import uuid

def create_notification(db, user_id, ntype, message, related_id=None):
    try:
        db.execute(
            'INSERT INTO notifications (id,user_id,type,message,related_id) VALUES (?,?,?,?,?)',
            (str(uuid.uuid4()), user_id, ntype, message, related_id)
        )
    except Exception as e:
        print(f'[Notification Error] {e}')
