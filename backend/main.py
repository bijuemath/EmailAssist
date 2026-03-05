from fastapi import FastAPI, HTTPException, Body
from pydantic import BaseModel
from typing import List, Optional
import datetime
from services.gmail_sync import GmailSyncService
from services.vector_store import VectorStoreService
from fastapi.middleware.cors import CORSMiddleware
import traceback

app = FastAPI()

# Enable CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

vector_store = VectorStoreService()

class GmailCredentials(BaseModel):
    email: str
    password: str

class Settings(BaseModel):
    open_router_key: str
    model: str
    gmail_email: str
    gmail_password: str

from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request, exc):
    print(f"Validation Error: {exc.errors()}")
    return JSONResponse(
        status_code=422,
        content={"detail": exc.errors(), "body": str(exc.body)},
    )

# In-memory storage for last sync time
sync_metadata = {"last_sync": None}

@app.get("/emails")
async def get_emails():
    return vector_store.get_all_emails()

@app.post("/sync")
async def sync_emails(creds: GmailCredentials, settings: Settings = Body(...)):
    try:
        print(f"Attempting sync for: {creds.email} (Inbox + Sent)")
        vector_store.api_key = settings.open_router_key
        sync_service = GmailSyncService(creds.email, creds.password)
        last_sync = sync_metadata["last_sync"]
        
        folders_to_sync = ['inbox', 'sent']
        total_fetched = 0
        
        for folder in folders_to_sync:
            print(f"Syncing folder: {folder}...")
            emails = sync_service.fetch_emails(folder, last_sync)
            if emails:
                vector_store.upsert_emails(emails)
                total_fetched += len(emails)
        
        sync_metadata["last_sync"] = datetime.datetime.now()
        print(f"Sync successful. Total fetched {total_fetched} emails across all folders.")
        return {"status": "success", "count": total_fetched}
    except Exception as e:
        print("Sync failed:")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Sync Error: {str(e)}")

class SendEmailRequest(BaseModel):
    to_email: Optional[str] = None
    subject: Optional[str] = None
    body: Optional[str] = None
    gmail_email: Optional[str] = None
    gmail_password: Optional[str] = None

@app.post("/send")
async def send_email(req: SendEmailRequest):
    try:
        print(f"Send Request: To={req.to_email}, Subject={req.subject}, From={req.gmail_email}")
        
        if not req.to_email or not req.gmail_email or not req.gmail_password:
            missing = [f for f in ["to_email", "gmail_email", "gmail_password"] if not getattr(req, f)]
            raise HTTPException(status_code=400, detail=f"Missing required fields: {', '.join(missing)}")

        sync_service = GmailSyncService(req.gmail_email, req.gmail_password)
        sync_service.send_email(req.to_email, req.subject or "No Subject", req.body or "")
        return {"status": "success", "message": "Email sent"}
    except Exception as e:
        print("Send failed:")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Send Error: {str(e)}")

from services.ai_agent import AIAgentService

ai_service = AIAgentService(vector_store=vector_store)

@app.post("/ai/process")
async def process_email(
    content: str = Body(...),
    tone: str = Body("neutral"),
    model: str = Body("openai/gpt-4o-mini"),
    api_key: str = Body(...),
    email_date: str = Body("Unknown")
):
    try:
        # Set API key for RAG context retrieval
        vector_store.api_key = api_key
        result = ai_service.process_email(content, tone, model, api_key, email_date)
        return result
    except Exception as e:
        error_msg = str(e)
        print(f"AI Processing failed: {error_msg}")
        
        # User-friendly guidance for common OpenRouter errors
        if "402" in error_msg:
            friendly_error = "AI credits exhausted. Please switch to a 'free' model in settings or add credits to OpenRouter."
        elif "401" in error_msg:
            friendly_error = "Invalid API Key. Please check your OpenRouter key in settings."
        elif "404" in error_msg:
            friendly_error = f"Model '{model}' not found or unavailable. Try 'openrouter/free'."
        else:
            friendly_error = f"AI Error: {error_msg}"
        
        raise HTTPException(status_code=500, detail=friendly_error)

@app.post("/ai/compose")
async def ai_compose_email(
    draft: str = Body(...),
    tone: str = Body("professional"),
    model: str = Body("openai/gpt-4o-mini"),
    api_key: str = Body(...)
):
    try:
        formatted_body = ai_service.compose_email(draft, tone, model, api_key)
        return {"formatted_body": formatted_body}
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/ai/chat")
async def ai_chat(
    query: str = Body(...),
    model: str = Body("openai/gpt-4o-mini"),
    api_key: str = Body(...)
):
    try:
        # Set API key for RAG context retrieval
        vector_store.api_key = api_key
        response = ai_service.chat_with_emails(query, model, api_key)
        return {"response": response}
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/emails/{email_id}/read")
async def update_read_status(email_id: str, read: bool = Body(embed=True)):
    try:
        vector_store.update_email_read_status(email_id, read)
        return {"status": "success"}
    except Exception as e:
        print(f"Failed to update read status: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/emails/{email_id}/metadata")
async def update_metadata(email_id: str, metadata: dict = Body(...)):
    try:
        vector_store.update_email_metadata(email_id, metadata)
        return {"status": "success"}
    except Exception as e:
        print(f"Failed to update metadata: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/analytics")
async def get_analytics():
    try:
        emails = vector_store.get_all_emails()
        if not emails:
            return {
                "total_emails": 0,
                "avg_sentiment": 0,
                "conversion_rate": 0,
                "escalation_rate": 0,
                "intent_counts": {}
            }
        
        total = len(emails)
        sentiments = [e.get("sentiment", 5.0) for e in emails]
        avg_sentiment = sum(sentiments) / total
        
        # Only count incoming quote requests for the conversion denominator
        quotes = [e for e in emails if e.get("intent") == "quote-request" and e.get("folder") == "inbox"]
        deals = [e for e in emails if e.get("is_deal", False)]
        
        conversion_rate = (len(deals) / len(quotes) * 100) if quotes else 0
        
        escalations = [e for e in emails if e.get("intent") == "escalation"]
        escalation_rate = (len(escalations) / total * 100)
        
        intent_counts = {}
        for e in emails:
            it = e.get("intent", "general")
            intent_counts[it] = intent_counts.get(it, 0) + 1
            
        return {
            "total_emails": total,
            "avg_sentiment": round(avg_sentiment, 1),
            "conversion_rate": round(conversion_rate, 1),
            "escalation_rate": round(escalation_rate, 1),
            "intent_counts": intent_counts,
            "avg_response_time": "1.2h" # Simulated for demo
        }
    except Exception as e:
        print(f"Analytics failed: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
