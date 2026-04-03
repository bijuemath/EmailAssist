from lancedb.pydantic import LanceModel, Vector
import lancedb
import pandas as pd
import os
from typing import List, Dict, Any, Optional
from openai import OpenAI

class EmailModel(LanceModel):
    id: str
    subject: str
    sender: str
    recipient: str
    body: str
    date: str
    read: bool
    # text-embedding-3-small has 1536 dimensions
    vector: Vector(1536)

class VectorStoreService:
    def __init__(self, db_path: str = "./data/email_db", api_key: str = None):
        os.makedirs(db_path, exist_ok=True)
        self.db = lancedb.connect(db_path)
        self.table_name = "emails_v10" # Version 10: Added folder field
        self._api_key = None
        self._client = None
        if api_key or os.getenv("OPENROUTER_API_KEY"):
            self.api_key = api_key or os.getenv("OPENROUTER_API_KEY")

    @property
    def api_key(self):
        return self._api_key

    @api_key.setter
    def api_key(self, value):
        if value != self._api_key:
            self._api_key = value
            self._client = None
            if value:
                print(f"VectorStoreService: API Key updated (ends in ...{value[-4:]})")

    @property
    def client(self):
        if self._client is None:
            if not self.api_key:
                raise ValueError("API Key required for embeddings. Please provide it in constructor or OPENROUTER_API_KEY env var.")
            self._client = OpenAI(
                base_url="https://openrouter.ai/api/v1",
                api_key=self.api_key,
                default_headers={
                    "HTTP-Referer": "http://localhost:3000",
                    "X-Title": "AI Email Builder",
                }
            )
        return self._client

    def _get_or_create_table(self):
        if self.table_name in self.db.table_names():
            return self.db.open_table(self.table_name)
        
        class EmailModelV10(LanceModel):
            id: str
            subject: str
            sender: str
            senderEmail: str
            recipient: str # Added in v9/v10
            body: str
            timestamp: str
            preview: str
            intent: str
            sentiment: float
            is_deal: bool
            read: bool
            folder: str # Added in v10 ('inbox', 'sent')
            vector: Vector(1536)
            
        return self.db.create_table(self.table_name, schema=EmailModelV10)

    def get_embeddings(self, texts: List[str]) -> List[List[float]]:
        model_name = "openai/text-embedding-ada-002"
        processed_texts = [ (text.strip()[:8000] if text else "empty") for text in texts ]

        try:
            print(f"Generating embeddings for {len(processed_texts)} items using {model_name}...")
            response = self.client.embeddings.create(
                model=model_name,
                input=processed_texts
            )
            return [data.embedding for data in response.data]
        except Exception as e:
            print(f"Embedding generation failed: {str(e)}")
            raise e

    def upsert_emails(self, emails: List[Dict[str, Any]]):
        if not emails:
            return
        
        table = self._get_or_create_table()
        
        formatted_emails = []
        for email in emails:
            display_body = email.get("cleanBody") or email.get("body", "")
            
            formatted_emails.append({
                "id": str(email.get("id", "")),
                "subject": str(email.get("subject", "")),
                "sender": str(email.get("sender", "")),
                "senderEmail": str(email.get("senderEmail", "")),
                "recipient": str(email.get("recipient", "")),
                "body": str(display_body),
                "timestamp": str(email.get("timestamp", "")),
                "preview": str(email.get("preview", "")),
                "intent": str(email.get("intent", "general")),
                "sentiment": float(email.get("sentiment", 5.0)),
                "is_deal": bool(email.get("is_deal", False)),
                "read": bool(email.get("read", False)),
                "folder": str(email.get("folder", "inbox")) # Default to inbox
            })

        try:
            current_df = table.to_pandas()
            existing_ids = set(current_df['id'].astype(str).tolist()) if not current_df.empty else set()
            new_emails = [e for e in formatted_emails if e['id'] not in existing_ids]
            
            if new_emails:
                texts_to_embed = [f"{e['subject']} {e['body']}" for e in new_emails]
                vectors = self.get_embeddings(texts_to_embed)
                
                for i, e in enumerate(new_emails):
                    e['vector'] = vectors[i]
                
                table.add(new_emails)
                print(f"Added {len(new_emails)} new emails to vector store (v10).")
        except Exception as e:
            print(f"Error in upsert_emails: {str(e)}")
            raise e

    def get_all_emails(self) -> List[Dict[str, Any]]:
        table = self._get_or_create_table()
        df = table.to_pandas()
        if 'vector' in df.columns:
            df = df.drop(columns=['vector'])
        return df.to_dict('records')

    def update_email_metadata(self, email_id: str, metadata: Dict[str, Any]):
        table = self._get_or_create_table()
        # Filter metadata to only include valid fields that exist in the schema
        valid_fields = {"intent", "sentiment", "is_deal"}
        update_values = {k: v for k, v in metadata.items() if k in valid_fields}
        
        if update_values:
            # Ensure types are correct for LanceDB
            if "sentiment" in update_values:
                update_values["sentiment"] = float(update_values["sentiment"])
            if "is_deal" in update_values:
                update_values["is_deal"] = bool(update_values["is_deal"])
                
            table.update(where=f'id = "{email_id}"', values=update_values)
            print(f"Updated metadata for email {email_id}: {update_values}")

    def update_email_read_status(self, email_id: str, read: bool):
        table = self._get_or_create_table()
        table.update(where=f'id = "{email_id}"', values={"read": read})
        print(f"Updated read status for email {email_id} to {read}")

    def search_emails(self, query: str, limit: int = 5) -> List[Dict[str, Any]]:
        table = self._get_or_create_table()
        query_vector = self.get_embeddings([query])[0]
        results = table.search(query_vector).limit(limit).to_list()
        for r in results:
            if 'vector' in r:
                del r['vector']
        return results

    def get_all_emails(self) -> List[Dict[str, Any]]:
        table = self._get_or_create_table()
        df = table.to_pandas()
        if 'vector' in df.columns:
            df = df.drop(columns=['vector'])
        return df.to_dict('records')

    def update_email_read_status(self, email_id: str, read: bool):
        table = self._get_or_create_table()
        table.update(where=f'id = "{email_id}"', values={"read": read})
        print(f"Updated read status for email {email_id} to {read}")

    def search_emails(self, query: str, limit: int = 5) -> List[Dict[str, Any]]:
        table = self._get_or_create_table()
        query_vector = self.get_embeddings([query])[0]
        results = table.search(query_vector).limit(limit).to_list()
        for r in results:
            if 'vector' in r:
                del r['vector']
        return results
