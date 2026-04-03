import lancedb
import os

db_path = "./backend/data/email_db"
if not os.path.exists(db_path):
    print("DB not found")
    exit()

db = lancedb.connect(db_path)
table = db.open_table("emails")
df = table.to_pandas()
print(f"Total rows: {len(df)}")
print(f"Unique IDs: {df['id'].nunique()}")

if len(df) > df['id'].nunique():
    print("Duplicates detected!")
    dup_counts = df['id'].value_counts()
    print("Top 5 duplicates:")
    print(dup_counts[dup_counts > 1].head(5))
