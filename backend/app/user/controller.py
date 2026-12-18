from fastapi import HTTPException, status, Request
from app.user.dtos import UserSchema, LoginSchema

from sqlalchemy.orm import Session
from app.user.models import UserModel
from pwdlib import PasswordHash
import jwt
from app.utils.settings import settings
from datetime import datetime, timedelta
from jwt.exceptions import InvalidTokenError

password_hash = PasswordHash.recommended()
def get_password_hash(password):
    return password_hash.hash(password)

def verify_password(plain_password, hashed_password):
    return password_hash.verify(plain_password, hashed_password)

def register(body: UserSchema, db: Session):
    is_user = db.query(UserModel).filter(UserModel.username == body.username).first()
    
    if is_user:
        raise HTTPException(400, detail="User is already registered")
    
    is_user = db.query(UserModel).filter(UserModel.email == body.email).first()
    if is_user:
        raise HTTPException(400, detail="Email Address is already exist")
    
    hash_password = get_password_hash(body.password)
    
    new_user = UserModel(
        name = body.name,
        username = body.username,
        has_password = hash_password,
        email = body.email
    )
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user


def login_user(body:LoginSchema ,db: Session):
    user = db.query(UserModel).filter(UserModel.username == body.username).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="You enter wrong username")
    
    if not verify_password(body.password, user.has_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="You enter wrong username") 
        
    exp_time = datetime.now() + timedelta(minutes=settings.EXP_TIME)
    token = jwt.encode({"_id": user.id, "exp": exp_time}, settings.SECRET_KEY, settings.ALGORITHM)
    
    
    return {"token" : token}

def is_authenticated(request: Request, db: Session):
    try:
        token = request.headers.get('authorization')
        if not token:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="You are unauthorized")
        token = token.split(" ")[-1]
        
        data = jwt.decode(token, settings.SECRET_KEY, settings.ALGORITHM)
        # print()
        user_id = data.get("_id")
        
        user = db.query(UserModel).filter(UserModel.id == user_id).first()
        if not user:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="You are unauthorized")
        
        return user
    except InvalidTokenError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="You are unauthorized")