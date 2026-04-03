
import sys
import os
import datetime
from unittest.mock import MagicMock, patch

# Add backend to path
sys.path.append(os.path.join(os.getcwd(), 'backend'))

from services.gmail_sync import GmailSyncService

def test_gmail_sync_structure():
    service = GmailSyncService("test@gmail.com", "test password")
    
    # Check if disconnect exists
    assert hasattr(service, 'disconnect'), "GmailSyncService missing disconnect method"
    
    # Test connect with mock
    with patch('imaplib.IMAP4_SSL') as mock_imap:
        mock_instance = MagicMock()
        mock_imap.return_value = mock_instance
        
        # Test password cleaning
        service.connect()
        mock_instance.login.assert_called_with("test@gmail.com", "testpassword")
        
        # Test disconnect
        service.disconnect()
        mock_instance.close.assert_called_once()
        mock_instance.logout.assert_called_once()
        assert service.mail is None
        
    print("Verification successful: disconnect method works and password cleaning is active.")

if __name__ == "__main__":
    try:
        test_gmail_sync_structure()
    except Exception as e:
        print(f"Verification failed: {e}")
        sys.exit(1)
