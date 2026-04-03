import lancedb
import pandas as pd
import os

def deduplicate():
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
    
    initial_count = len(df)
    # Sort by timestamp (if exists) or just keep first. Assuming newer might have better categorization if I reran categorization recently.
    # But for now, just drop duplicates based on 'id'.
    df_clean = df.drop_duplicates(subset=['id'], keep='first')
    
    final_count = len(df_clean)
    
    # Overwrite the table with clean data
    db.create_table(table_name, data=df_clean, mode="overwrite")
    print(f"Successfully deduplicated database.")
    print(f"Rows before: {initial_count}")
    print(f"Rows after: {final_count}")
    print(f"Removed {initial_count - final_count} duplicates.")

if __name__ == "__main__":
    deduplicate()
