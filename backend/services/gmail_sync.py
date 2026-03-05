import imaplib
import smtplib
import email
from email.header import decode_header
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import datetime
from typing import List, Dict, Any

class GmailSyncService:
    def __init__(self, username: str, password: str):
        self.username = username
        self.password = password
        self.imap_url = 'imap.gmail.com'
        self.mail = None

    def send_email(self, to_email: str, subject: str, body: str):
        """Send an email using Gmail's SMTP server."""
        try:
            # Clean password (common issue with App Passwords)
            clean_password = self.password.replace(" ", "")
            
            # Create message
            msg = MIMEMultipart()
            msg['From'] = self.username
            msg['To'] = to_email
            msg['Subject'] = subject
            msg.attach(MIMEText(body, 'plain'))
            
            # Connect to SMTP
            server = smtplib.SMTP('smtp.gmail.com', 587)
            server.starttls()
            server.login(self.username, clean_password)
            server.send_message(msg)
            server.quit()
            
            print(f"Email sent successfully to {to_email}")
            return True
        except Exception as e:
            print(f"Failed to send email: {str(e)}")
            raise e

    def connect(self, folder: str = 'inbox'):
        try:
            # Clean password (common issue with App Passwords)
            clean_password = self.password.replace(" ", "")
            
            self.mail = imaplib.IMAP4_SSL(self.imap_url)
            self.mail.login(self.username, clean_password)
            
            # Select the requested folder
            rv, data = self.mail.select(folder)
            if rv != 'OK':
                # Try common Sent folder names if 'sent' fails
                if folder.lower() == 'sent':
                    sent_folders = ['"[Gmail]/Sent Mail"', 'Sent', 'Sent Messages', 'Sent Items']
                    for sf in sent_folders:
                        rv, data = self.mail.select(sf)
                        if rv == 'OK': 
                            print(f"Connected to Sent folder: {sf}")
                            return
                raise Exception(f"Could not select folder: {folder}")
            
            print(f"Successfully connected to Gmail folder '{folder}' for {self.username}")
        except imaplib.IMAP4.error as e:
            error_msg = str(e)
            if "AUTHENTICATIONFAILED" in error_msg or "Application-specific password required" in error_msg:
                print(f"Authentication failed for {self.username}.")
                raise Exception("Authentication Failed: Please ensure you are using a 16-character Google App Password. "
                                "Make sure IMAP is enabled in your Gmail settings (Settings > Forwarding and POP/IMAP).")
            print(f"IMAP error: {error_msg}")
            raise e
        except Exception as e:
            print(f"Connection failed: {str(e)}")
            raise e

    def disconnect(self):
        """Safely disconnect from the IMAP server."""
        if self.mail:
            try:
                self.mail.close()
                self.mail.logout()
            except:
                pass
            finally:
                self.mail = None

    def _clean_body(self, html_or_text: str, is_html: bool = False) -> str:
        """Clean email body by stripping HTML and removing thread history."""
        import re
        
        clean_text = html_or_text
        
        # Try to strip HTML
        try:
            from bs4 import BeautifulSoup
            if is_html:
                soup = BeautifulSoup(html_or_text, 'html.parser')
                # Remove style and script tags
                for script_or_style in soup(["script", "style"]):
                    script_or_style.decompose()
                clean_text = soup.get_text(separator='\n')
        except ImportError:
            # Fallback: if bs4 is missing, use naive regex to strip HTML tags if needed
            if is_html:
                clean_text = re.sub(r'<style.*?>.*?</style>', '', html_or_text, flags=re.DOTALL | re.IGNORECASE)
                clean_text = re.sub(r'<script.*?>.*?</script>', '', clean_text, flags=re.DOTALL | re.IGNORECASE)
                clean_text = re.sub(r'<[^>]+>', ' ', clean_text)
        except Exception as e:
            print(f"HTML cleaning error: {str(e)}")

        # Step 2: Remove thread markers (On ... wrote, Forwarded message, etc.)
        markers = [
            r'(?i)-+\s*Forwarded message\s*-+',
            r'(?i)On\s+[\s\S]*?wrote:',
            r'(?i)From:[\s\S]*?Sent:.*',
            r'(?i)From:[\s\S]*?Date:.*',
            r'(?i)-+\s*Original Message\s*-+'
        ]
        
        latest_msg = clean_text
        for marker in markers:
            parts = re.split(marker, latest_msg, flags=re.MULTILINE)
            if len(parts) > 1:
                latest_msg = parts[0]
                break

        # Step 3: Strip lines starting with > (quoted text)
        lines = latest_msg.split('\n')
        clean_lines = []
        for line in lines:
            trimmed = line.strip()
            if trimmed.startswith('>') or trimmed.startswith('---'):
                break
            clean_lines.append(line)
        
        final_text = '\n'.join(clean_lines).strip()
        
        # Final cleanup: remove excessive whitespace
        final_text = re.sub(r'\n\s*\n', '\n\n', final_text)
        
        return final_text or clean_text.strip()

    def fetch_emails(self, folder: str = 'inbox', last_sync_time: datetime.datetime = None) -> List[Dict[Any, Any]]:
        self.connect(folder)
        try:
            search_criteria = 'ALL'
            if last_sync_time:
                date_str = last_sync_time.strftime("%d-%b-%Y")
                search_criteria = f'(SINCE "{date_str}")'

            result, data = self.mail.search(None, search_criteria)
            if result != 'OK':
                return []
                
            email_ids = data[0].split()
            fetched_emails = []
            
            # Limit to last 50 emails for sync speed in demo
            for e_id in email_ids[-50:]:
                try:
                    result, msg_data = self.mail.fetch(e_id, '(RFC822)')
                    if result != 'OK': continue
                    
                    for response_part in msg_data:
                        if isinstance(response_part, tuple):
                            msg = email.message_from_bytes(response_part[1])
                            
                            subject_header = msg.get('Subject', '(No Subject)')
                            decoded_subjects = decode_header(subject_header)
                            subject = ""
                            for content, encoding in decoded_subjects:
                                if isinstance(content, bytes):
                                    subject += content.decode(encoding if encoding else 'utf-8', errors='replace')
                                else:
                                    subject += content
                            
                            sender = msg.get('From', 'Unknown')
                            recipient = msg.get('To', 'Unknown')
                            date_str = msg.get('Date', '')
                            
                            body = ""
                            full_body = ""
                            is_html_content = False
                            
                            if msg.is_multipart():
                                # Try to find HTML part first, then fall back to plain text
                                html_part = None
                                plain_part = None
                                
                                for part in msg.walk():
                                    content_type = part.get_content_type()
                                    content_disposition = str(part.get("Content-Disposition"))
                                    
                                    if "attachment" in content_disposition:
                                        continue
                                        
                                    if content_type == "text/html":
                                        html_part = part
                                    elif content_type == "text/plain":
                                        plain_part = part
                                
                                target_part = html_part or plain_part
                                if target_part:
                                    is_html_content = target_part.get_content_type() == "text/html"
                                    payload = target_part.get_payload(decode=True)
                                    if payload:
                                        full_body = payload.decode(errors='replace')
                            else:
                                is_html_content = msg.get_content_type() == "text/html"
                                payload = msg.get_payload(decode=True)
                                if payload:
                                    full_body = payload.decode(errors='replace')

                            clean_body = self._clean_body(full_body, is_html_content)

                            def _categorize_intent(subject, body):
                                content = (subject + " " + (body or "")).lower()
                                # Check for escalation first as it's highest priority
                                if any(word in content for word in ["escalation", "urgent", "immediate attention", "delayed", "fast"]):
                                    return "escalation"
                                if any(word in content for word in ["quote", "quotation", "price", "pricing", "estimate"]):
                                    return "quote-request"
                                if any(word in content for word in ["follow-up", "follow up", "checking in", "status update"]):
                                    return "follow-up"
                                if any(word in content for word in ["thank you", "thanks", "appreciated"]):
                                    return "thank-you"
                                return "general"

                            intent = _categorize_intent(subject, clean_body or full_body)

                            print(f"[{folder}] Fetched: {subject[:30]}... from {sender}")
                            
                            fetched_emails.append({
                                "id": f"{folder}_{e_id.decode(errors='replace')}",
                                "sender": sender,
                                "senderEmail": email.utils.parseaddr(sender)[1],
                                "recipient": recipient,
                                "subject": subject,
                                "body": clean_body or full_body,
                                "cleanBody": clean_body,
                                "timestamp": date_str,
                                "preview": (clean_body[:150] if clean_body else full_body[:150]) + "...",
                                "intent": intent,
                                "folder": "inbox" if folder.lower() == 'inbox' else "sent",
                                "read": True if folder.lower() != 'inbox' else False
                            })
                except Exception as e:
                    print(f"Error fetching email {e_id}: {str(e)}")
                    continue
            
            print(f"Finished fetching {len(fetched_emails)} emails from '{folder}'")
            return fetched_emails
        finally:
            self.disconnect()
