import os
from typing import TypedDict, Annotated, List, Dict
from langgraph.graph import StateGraph, END
from openai import OpenAI
import json
from services.vector_store import VectorStoreService

class AgentState(TypedDict):
    content: str
    tone: str
    intent: str
    summary: str
    response: str
    model: str
    api_key: str
    email_date: str
    timeline: List[Dict]
    actions: List[Dict]
    context: str # Added for RAG
    sentiment: float # Added for Analytics
    is_deal: bool # Added for Analytics

class AIAgentService:
    def __init__(self, vector_store: VectorStoreService = None):
        self.vector_store = vector_store or VectorStoreService()
        self.workflow = StateGraph(AgentState)
        self._build_graph()

    def _get_client(self, state: AgentState):
        headers = {
            "HTTP-Referer": "http://localhost:3000",
            "X-Title": "AI Email Builder",
        }
        return OpenAI(
            base_url="https://openrouter.ai/api/v1",
            api_key=state["api_key"],
            default_headers=headers
        )

    def retrieve_context_node(self, state: AgentState):
        print(f"--- AI Task: Retrieving Context ---")
        try:
            # Search for relevant emails in the vector store
            query = state["content"]
            relevant_emails = self.vector_store.search_emails(query, limit=3)
            
            context_parts = []
            for email in relevant_emails:
                # Use 'timestamp' which is the current schema property
                part = f"From: {email['sender']}\nSubject: {email['subject']}\nDate: {email.get('timestamp', 'Unknown')}\nContent: {email['body']}"
                context_parts.append(part)
            
            state["context"] = "\n\n---\n\n".join(context_parts) if context_parts else "No relevant historical context found."
        except Exception as e:
            print(f"Context retrieval failed: {str(e)}")
            state["context"] = "Error retrieving context."
        return state

    def process_node(self, state: AgentState):
        try:
            client = self._get_client(state)
            print(f"--- AI Task: Consolidated Processing ({state['model']}) ---")
            
            import datetime
            now_str = datetime.datetime.now().strftime("%Y-%m-%d %H:%M")
            email_date = state.get("email_date", "Unknown")
            
            prompt_template = """Analyze this email and return JSON.
            
            PREVIOUS CONTEXT:
            {context}

            - "intent": One of [quote-request, follow-up, escalation, thank-you, general]
            - "sentiment": 1-10 (1=negative, 5=neutral, 10=positive)
            - "is_deal": boolean (true if success/ordered/paid)
            - "summary": 1-2 sentences.
            - "timeline": [{"id": 1, "type": "event", "title": "...", "date": "...", "icon": "mail|check-circle|clock|alert-triangle", "color": "...", "warning": bool, "highlight": bool}]
            - "actions": 2 recommended actions.
            - "response": Professional response in {tone} tone. DO include a professional greeting/salutation at the beginning that matches the {tone} tone (e.g., "Dear" for formal, "Hi" for neutral/friendly) on its own separate line with a blank line after it. Do NOT include a signature, sign-off, closing remark, or name at the end.
            
            EMAIL:
            {content}
            """
            
            prompt = prompt_template.replace("{context}", state.get("context", ""))\
                                  .replace("{now_str}", now_str)\
                                  .replace("{email_date}", email_date)\
                                  .replace("{tone}", state.get("tone", "neutral"))\
                                  .replace("{content}", state.get("content", ""))
            
            response = client.chat.completions.create(
                model=state["model"],
                messages=[
                    {"role": "system", "content": "You are an AI email assistant. Use the provided context to inform your analysis and response. Return only valid JSON."},
                    {"role": "user", "content": prompt}
                ],
                max_tokens=1500,
                response_format={ "type": "json_object" }
            )
            
            content = response.choices[0].message.content.strip()
            data = json.loads(content)
            
            state["intent"] = data.get("intent", "general")
            state["sentiment"] = float(data.get("sentiment", 5.0))
            state["is_deal"] = bool(data.get("is_deal", False))
            state["summary"] = data.get("summary", "")
            state["timeline"] = data.get("timeline", [])
            state["actions"] = data.get("actions", [])
            state["response"] = data.get("response", "")
            
        except Exception as e:
            print(f"Consolidated processing failed: {str(e)}")
            state["intent"] = "general"
            state["summary"] = "Error processing email."
            state["response"] = f"Error: {str(e)}"
        return state

    def _build_graph(self):
        self.workflow.add_node("retrieve", self.retrieve_context_node)
        self.workflow.add_node("process", self.process_node)
        self.workflow.set_entry_point("retrieve")
        self.workflow.add_edge("retrieve", "process")
        self.workflow.add_edge("process", END)
        self.app = self.workflow.compile()

    def process_email(self, content: str, tone: str, model: str, api_key: str, email_date: str = "Unknown"):
        initial_state = {
            "content": content,
            "tone": tone,
            "model": model,
            "api_key": api_key,
            "email_date": email_date,
            "intent": "",
            "summary": "",
            "response": "",
            "timeline": [],
            "actions": [],
            "context": ""
        }
        return self.app.invoke(initial_state)

    def compose_email(self, draft: str, tone: str, model: str, api_key: str):
        """Format a rough draft into a professional email."""
        client = OpenAI(
            base_url="https://openrouter.ai/api/v1",
            api_key=api_key,
            default_headers={
                "HTTP-Referer": "http://localhost:3000",
                "X-Title": "AI Email Builder",
            }
        )
        
        prompt = f"""Format this rough draft into a professional, well-formatted email.
        TONE: {tone}
        DRAFT: {draft}
        
        Return ONLY the formatted email body text, no extra explanation or subjects. 
        DO include a greeting/salutation at the beginning that matches the {tone} tone (e.g., "Dear" for formal, "Hi" for neutral/friendly) on its own separate line with a blank line after it. 
        Do NOT include a signature, sign-off, closing remark, or name at the end.
        """
        
        try:
            print(f"--- AI Task: Formatting Draft ({model}) ---")
            response = client.chat.completions.create(
                model=model,
                messages=[
                    {"role": "system", "content": "You are an expert professional communicator."},
                    {"role": "user", "content": prompt}
                ],
                max_tokens=1000
            )
            return response.choices[0].message.content.strip()
        except Exception as e:
            print(f"Draft formatting failed: {str(e)}")
            return draft # Fallback to original
    def chat_with_emails(self, query: str, model: str, api_key: str):
        """Answer a user's question about their emails using RAG."""
        client = OpenAI(
            base_url="https://openrouter.ai/api/v1",
            api_key=api_key,
            default_headers={
                "HTTP-Referer": "http://localhost:3000",
                "X-Title": "AI Email Builder",
            }
        )
        
        print(f"--- AI Task: Chat RAG Retrieval ---")
        relevant_emails = self.vector_store.search_emails(query, limit=10)
        
        context_parts = []
        for email in relevant_emails:
            part = f"From: {email['sender']}\nSubject: {email['subject']}\nDate: {email.get('timestamp', 'Unknown')}\nIntent: {email.get('intent', 'general')}\nContent: {email['body']}"
            context_parts.append(part)
        
        context = "\n\n---\n\n".join(context_parts) if context_parts else "No relevant historical emails found."
        
        import datetime
        now_str = datetime.datetime.now().strftime("%Y-%m-%d %H:%M")
        
        prompt = f"""You are a smart email assistant. Answer the user's question based on the provided email context.
        
        TODAY'S DATE: {now_str}
        
        USER QUESTION: {query}
        
        RELEVANT EMAIL CONTEXT:
        {context}
        
        INSTRUCTIONS:
        - Use the context to provide specific answers.
        - If the context doesn't contain the answer, be honest but helpful.
        - Format your response using Markdown (bullets, bolding) for readability.
        - Be concise but thorough.
        """
        
        try:
            print(f"--- AI Task: Chat Processing ({model}) ---")
            response = client.chat.completions.create(
                model=model,
                messages=[
                    {"role": "system", "content": "You are a helpful AI assistant managing an inbox. Answer questions based on the retrieved email context."},
                    {"role": "user", "content": prompt}
                ],
                max_tokens=1500
            )
            return response.choices[0].message.content.strip()
        except Exception as e:
            print(f"Chat processing failed: {str(e)}")
            return f"Error: {str(e)}"
