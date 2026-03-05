import lancedb
import pandas as pd
import os

def update_intents():
    db_path = "./backend/data/email_db"
    if not os.path.exists(db_path):
        print(f"Database not found at {db_path}")
        return

    db = lancedb.connect(db_path)
    table_name = "emails"
    
    if table_name not in db.table_names():
        print(f"Table {table_name} not found.")
        return

    table = db.open_table(table_name)
    df = table.to_pandas()
    
    def categorize(row):
        content = (str(row['subject']) + " " + str(row['body'])).lower()
        if any(word in content for word in ["escalation", "urgent", "immediate attention", "delayed"]):
            return "escalation"
        elif any(word in content for word in ["quote", "quotation", "price", "pricing", "estimate"]):
            return "quote-request"
        elif any(word in content for word in ["follow-up", "follow up", "checking in", "status update"]):
            return "follow-up"
        elif any(word in content for word in ["thank you", "thanks", "appreciated"]):
            return "thank-you"
        return "general"

    df['intent'] = df.apply(categorize, axis=1)
    
    # Overwrite the table with updated data
    db.create_table(table_name, data=df, mode="overwrite")
    print(f"Successfully updated {len(df)} emails.")
    
    # Verify counts
    counts = df['intent'].value_counts()
    print("\nUpdated Intent counts:")
    print(counts)

if __name__ == "__main__":
    update_intents()
