import os
import re

dir_path = r'c:\Users\Chaudhry Traders\Desktop\cutofyp\fyp\FYP Latex Templete (1)\Figures'

labels = {
    'Buyer --> Register': 'Buyer -->|Creates Account| Register',
    'Seller --> Register': 'Seller -->|Creates Account| Register',
    'Buyer --> Login': 'Buyer -->|Authenticates| Login',
    'Seller --> Login': 'Seller -->|Authenticates| Login',
    'Admin --> Login': 'Admin -->|Authenticates| Login',
    'Buyer --> Verify': 'Buyer -->|Confirms Email| Verify',
    'Seller --> Verify': 'Seller -->|Confirms Email| Verify',
    'Buyer --> ManageProfile': 'Buyer -->|Updates Info| ManageProfile',
    'Seller --> ManageProfile': 'Seller -->|Updates Info| ManageProfile',
    'Admin --> ManageProfile': 'Admin -->|Updates Info| ManageProfile',
    'Buyer --> RecoverPwd': 'Buyer -->|Resets Password| RecoverPwd',
    'Seller --> RecoverPwd': 'Seller -->|Resets Password| RecoverPwd',

    'Seller --> DraftListing': 'Seller -->|Enters Details| DraftListing',
    'DraftListing --> UploadImages': 'DraftListing -->|Adds Photos| UploadImages',
    'UploadImages --> SetPrice': 'UploadImages -->|Sets Value| SetPrice',
    'SetPrice --> Publish': 'SetPrice -->|Submits| Publish',
    'Seller --> EditListing': 'Seller -->|Modifies| EditListing',
    'Seller --> DeleteListing': 'Seller -->|Removes| DeleteListing',
    'Admin --> Publish': 'Admin -->|Approves/Rejects| Publish',
    'Admin --> DeleteListing': 'Admin -->|Moderates| DeleteListing',

    'Buyer --> Browse': 'Buyer -->|Views Feed| Browse',
    'Unregistered --> Browse': 'Unregistered -->|Views Feed| Browse',
    'Buyer --> Search': 'Buyer -->|Inputs Keywords| Search',
    'Unregistered --> Search': 'Unregistered -->|Inputs Keywords| Search',
    'Buyer --> Filter': 'Buyer -->|Refines Results| Filter',
    'Unregistered --> Filter': 'Unregistered -->|Refines Results| Filter',
    'Buyer --> View': 'Buyer -->|Checks Details| View',
    'Unregistered --> View': 'Unregistered -->|Checks Details| View',
    'Buyer --> Compare': 'Buyer -->|Evaluates| Compare',

    'Buyer --> PlaceBid': 'Buyer -->|Submits Offer| PlaceBid',
    'PlaceBid --> ValidateBid': 'PlaceBid -->|System Checks| ValidateBid',
    'ValidateBid --> Broadcast': 'ValidateBid -->|Updates Room| Broadcast',
    'SystemTimer --> TrackTime': 'SystemTimer -->|Monitors| TrackTime',
    'TrackTime --> CloseAuction': 'TrackTime -->|Ends Bidding| CloseAuction',

    'Buyer --> ClickBuy': 'Buyer -->|Initiates Purchase| ClickBuy',
    'ClickBuy --> Confirm': 'ClickBuy -->|Agrees to Terms| Confirm',
    'Confirm --> Lock': 'Confirm -->|Reserves Car| Lock',
    'Lock --> Pay': 'Lock -->|Enters Details| Pay',
    'Pay --> Escrow': 'Pay -->|Funds Held| Escrow',
    'Escrow --> Release': 'Escrow -->|Transaction Complete| Release',
    'Escrow --> Refund': 'Escrow -->|Transaction Failed| Refund',
    'Seller --> Release': 'Seller -->|Receives Funds| Release',
    'Admin --> Refund': 'Admin -->|Authorizes| Refund',
    'Pay -.-> PaymentAPI': 'Pay -.->|API Call| PaymentAPI',
    'Escrow -.-> PaymentAPI': 'Escrow -.->|API Call| PaymentAPI',

    'Admin --> Approve': 'Admin -->|Validates| Approve',
    'Admin --> Reject': 'Admin -->|Denies| Reject',
    'Admin --> ManageUsers': 'Admin -->|Bans/Unbans| ManageUsers',
    'Admin --> Monitor': 'Admin -->|Oversees| Monitor',
    'Admin --> Resolve': 'Admin -->|Arbitrates| Resolve',
    'Seller --> Approve': 'Seller -->|Awaits| Approve',
    'Buyer --> Resolve': 'Buyer -->|Raises Dispute| Resolve',
    'Seller --> Resolve': 'Seller -->|Participates| Resolve',

    'System --> GenerateAlert': 'System -->|Triggers| GenerateAlert',
    'GenerateAlert --> SendEmail': 'GenerateAlert -->|Queues| SendEmail',
    'GenerateAlert --> LogActivity': 'GenerateAlert -->|Records| LogActivity',
    'SendEmail --> EmailProvider': 'SendEmail -->|SMTP Relay| EmailProvider',
    'User --> MarkRead': 'User -->|Acknowledges| MarkRead',
    'Admin --> ViewLogs': 'Admin -->|Audits| ViewLogs',

    'Buyer --> B_Register': 'Buyer -->|Creates Account| B_Register',
    'Buyer --> B_Login': 'Buyer -->|Authenticates| B_Login',
    'Buyer --> B_Browse': 'Buyer -->|Views Feed| B_Browse',
    'Buyer --> B_View': 'Buyer -->|Checks Specs| B_View',
    'Buyer --> B_Bid': 'Buyer -->|Makes Offer| B_Bid',
    'Buyer --> B_Buy': 'Buyer -->|Purchases| B_Buy',
    'Seller --> S_Register': 'Seller -->|Creates Account| S_Register',
    'Seller --> S_Login': 'Seller -->|Authenticates| S_Login',
    'Seller --> S_Add': 'Seller -->|Posts Car| S_Add',
    'Admin --> A_Login': 'Admin -->|Authenticates| A_Login',
    'Admin --> A_Manage': 'Admin -->|Moderates| A_Manage',
    'Admin --> A_Monitor': 'Admin -->|Oversees| A_Monitor'
}

for filename in os.listdir(dir_path):
    if 'usecase' in filename and filename.endswith('.mmd'):
        filepath = os.path.join(dir_path, filename)
        with open(filepath, 'r') as f:
            content = f.read()
        
        for k, v in labels.items():
            content = content.replace(k, v)
            
        with open(filepath, 'w') as f:
            f.write(content)
