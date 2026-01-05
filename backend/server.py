from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# Helper function to convert ObjectId to string
def serialize_doc(doc):
    if doc and '_id' in doc:
        doc['_id'] = str(doc['_id'])
    return doc

# ============== MODELS ==============

# Student Models
class StudentCreate(BaseModel):
    name: str
    surname: str
    phone: str
    school: str
    class_name: str
    notes: Optional[str] = ""

class Student(BaseModel):
    id: str = Field(alias="_id")
    name: str
    surname: str
    phone: str
    school: str
    class_name: str
    notes: Optional[str] = ""
    created_at: datetime

    class Config:
        populate_by_name = True

# Ezber Program Models
class EzberProgramCreate(BaseModel):
    name: str
    description: Optional[str] = ""
    type: str  # "sure", "cuz", etc.

class EzberProgram(BaseModel):
    id: str = Field(alias="_id")
    name: str
    description: Optional[str] = ""
    type: str
    created_at: datetime

    class Config:
        populate_by_name = True

# Ezber Record Models
class EzberRecordCreate(BaseModel):
    student_id: str
    program_id: str
    sure_name: str
    ayet_start: Optional[int] = None
    ayet_end: Optional[int] = None
    status: str  # "başladı", "devam ediyor", "tamamlandı"
    quality: Optional[str] = ""  # "çok iyi", "iyi", "orta", "zayıf"
    notes: Optional[str] = ""

class EzberRecord(BaseModel):
    id: str = Field(alias="_id")
    student_id: str
    program_id: str
    sure_name: str
    ayet_start: Optional[int] = None
    ayet_end: Optional[int] = None
    status: str
    quality: Optional[str] = ""
    notes: Optional[str] = ""
    date: datetime

    class Config:
        populate_by_name = True

# Kuran Reading Models
class QuranReadingCreate(BaseModel):
    student_id: str
    sure_name: str
    ayet_range: Optional[str] = ""
    quality: Optional[str] = ""  # "çok iyi", "iyi", "orta", "zayıf"
    notes: Optional[str] = ""

class QuranReading(BaseModel):
    id: str = Field(alias="_id")
    student_id: str
    sure_name: str
    ayet_range: Optional[str] = ""
    quality: Optional[str] = ""
    notes: Optional[str] = ""
    date: datetime

    class Config:
        populate_by_name = True

# Homework Models
class HomeworkCreate(BaseModel):
    student_id: str
    title: str
    description: Optional[str] = ""
    due_date: Optional[datetime] = None
    file_base64: Optional[str] = ""
    status: str = "beklemede"  # "beklemede", "tamamlandı", "geç teslim"

class Homework(BaseModel):
    id: str = Field(alias="_id")
    student_id: str
    title: str
    description: Optional[str] = ""
    due_date: Optional[datetime] = None
    file_base64: Optional[str] = ""
    status: str
    created_at: datetime
    submitted_date: Optional[datetime] = None

    class Config:
        populate_by_name = True

# Risale Reading Models
class RisaleReadingCreate(BaseModel):
    student_id: str
    risale_name: str
    pages: str
    notes: Optional[str] = ""

class RisaleReading(BaseModel):
    id: str = Field(alias="_id")
    student_id: str
    risale_name: str
    pages: str
    notes: Optional[str] = ""
    date: datetime

    class Config:
        populate_by_name = True

# Attendance Models
class AttendanceCreate(BaseModel):
    student_id: str
    date: datetime
    status: str  # "present", "absent", "late"
    notes: Optional[str] = ""

class Attendance(BaseModel):
    id: str = Field(alias="_id")
    student_id: str
    date: datetime
    status: str
    notes: Optional[str] = ""

    class Config:
        populate_by_name = True

# ============== STUDENT ROUTES ==============

@api_router.post("/students", response_model=dict)
async def create_student(student: StudentCreate):
    student_dict = student.dict()
    student_dict['created_at'] = datetime.utcnow()
    result = await db.students.insert_one(student_dict)
    student_dict['_id'] = str(result.inserted_id)
    return serialize_doc(student_dict)

@api_router.get("/students", response_model=List[dict])
async def get_students():
    students = await db.students.find(
        {},
        {"name": 1, "surname": 1, "phone": 1, "school": 1, "class_name": 1, "created_at": 1}
    ).sort('created_at', -1).limit(100).to_list(100)
    return [serialize_doc(s) for s in students]

@api_router.get("/students/{student_id}", response_model=dict)
async def get_student(student_id: str):
    try:
        student = await db.students.find_one({"_id": ObjectId(student_id)})
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid student ID format")
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    return serialize_doc(student)

@api_router.put("/students/{student_id}", response_model=dict)
async def update_student(student_id: str, student: StudentCreate):
    try:
        result = await db.students.update_one(
            {"_id": ObjectId(student_id)},
            {"$set": student.dict()}
        )
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid student ID format")
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Student not found")
    updated = await db.students.find_one({"_id": ObjectId(student_id)})
    return serialize_doc(updated)

@api_router.delete("/students/{student_id}")
async def delete_student(student_id: str):
    try:
        result = await db.students.delete_one({"_id": ObjectId(student_id)})
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid student ID format")
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Student not found")
    # Delete related records
    await db.ezber_records.delete_many({"student_id": student_id})
    await db.quran_readings.delete_many({"student_id": student_id})
    await db.homework.delete_many({"student_id": student_id})
    await db.risale_readings.delete_many({"student_id": student_id})
    await db.attendance.delete_many({"student_id": student_id})
    return {"message": "Student deleted successfully"}

# ============== EZBER PROGRAM ROUTES ==============

@api_router.post("/ezber-programs", response_model=dict)
async def create_ezber_program(program: EzberProgramCreate):
    program_dict = program.dict()
    program_dict['created_at'] = datetime.utcnow()
    result = await db.ezber_programs.insert_one(program_dict)
    program_dict['_id'] = str(result.inserted_id)
    return serialize_doc(program_dict)

@api_router.get("/ezber-programs", response_model=List[dict])
async def get_ezber_programs():
    programs = await db.ezber_programs.find(
        {},
        {"name": 1, "description": 1, "type": 1, "created_at": 1}
    ).sort('created_at', -1).limit(100).to_list(100)
    return [serialize_doc(p) for p in programs]

@api_router.delete("/ezber-programs/{program_id}")
async def delete_ezber_program(program_id: str):
    result = await db.ezber_programs.delete_one({"_id": ObjectId(program_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Program not found")
    # Delete related records
    await db.ezber_records.delete_many({"program_id": program_id})
    return {"message": "Program deleted successfully"}

# ============== EZBER RECORD ROUTES ==============

@api_router.post("/ezber-records", response_model=dict)
async def create_ezber_record(record: EzberRecordCreate):
    record_dict = record.dict()
    record_dict['date'] = datetime.utcnow()
    result = await db.ezber_records.insert_one(record_dict)
    record_dict['_id'] = str(result.inserted_id)
    return serialize_doc(record_dict)

@api_router.get("/ezber-records/student/{student_id}", response_model=List[dict])
async def get_student_ezber_records(student_id: str):
    records = await db.ezber_records.find(
        {"student_id": student_id},
        {"student_id": 1, "program_id": 1, "sure_name": 1, "ayet_start": 1, "ayet_end": 1, "status": 1, "quality": 1, "notes": 1, "date": 1}
    ).sort('date', -1).limit(200).to_list(200)
    return [serialize_doc(r) for r in records]

@api_router.put("/ezber-records/{record_id}", response_model=dict)
async def update_ezber_record(record_id: str, record: EzberRecordCreate):
    result = await db.ezber_records.update_one(
        {"_id": ObjectId(record_id)},
        {"$set": record.dict()}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Record not found")
    updated = await db.ezber_records.find_one({"_id": ObjectId(record_id)})
    return serialize_doc(updated)

@api_router.delete("/ezber-records/{record_id}")
async def delete_ezber_record(record_id: str):
    result = await db.ezber_records.delete_one({"_id": ObjectId(record_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Record not found")
    return {"message": "Record deleted successfully"}

# ============== QURAN READING ROUTES ==============

@api_router.post("/quran-readings", response_model=dict)
async def create_quran_reading(reading: QuranReadingCreate):
    reading_dict = reading.dict()
    reading_dict['date'] = datetime.utcnow()
    result = await db.quran_readings.insert_one(reading_dict)
    reading_dict['_id'] = str(result.inserted_id)
    return serialize_doc(reading_dict)

@api_router.get("/quran-readings/student/{student_id}", response_model=List[dict])
async def get_student_quran_readings(student_id: str):
    readings = await db.quran_readings.find(
        {"student_id": student_id},
        {"student_id": 1, "sure_name": 1, "ayet_range": 1, "quality": 1, "notes": 1, "date": 1}
    ).sort('date', -1).limit(200).to_list(200)
    return [serialize_doc(r) for r in readings]

@api_router.delete("/quran-readings/{reading_id}")
async def delete_quran_reading(reading_id: str):
    result = await db.quran_readings.delete_one({"_id": ObjectId(reading_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Reading not found")
    return {"message": "Reading deleted successfully"}

# ============== HOMEWORK ROUTES ==============

@api_router.post("/homework", response_model=dict)
async def create_homework(homework: HomeworkCreate):
    homework_dict = homework.dict()
    homework_dict['created_at'] = datetime.utcnow()
    result = await db.homework.insert_one(homework_dict)
    homework_dict['_id'] = str(result.inserted_id)
    return serialize_doc(homework_dict)

@api_router.get("/homework/student/{student_id}", response_model=List[dict])
async def get_student_homework(student_id: str):
    homework = await db.homework.find(
        {"student_id": student_id},
        {"student_id": 1, "title": 1, "description": 1, "due_date": 1, "status": 1, "created_at": 1, "submitted_date": 1}
    ).sort('created_at', -1).limit(200).to_list(200)
    return [serialize_doc(h) for h in homework]

@api_router.put("/homework/{homework_id}", response_model=dict)
async def update_homework(homework_id: str, homework: HomeworkCreate):
    update_dict = homework.dict()
    if homework.status == "tamamlandı":
        update_dict['submitted_date'] = datetime.utcnow()
    result = await db.homework.update_one(
        {"_id": ObjectId(homework_id)},
        {"$set": update_dict}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Homework not found")
    updated = await db.homework.find_one({"_id": ObjectId(homework_id)})
    return serialize_doc(updated)

@api_router.delete("/homework/{homework_id}")
async def delete_homework(homework_id: str):
    result = await db.homework.delete_one({"_id": ObjectId(homework_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Homework not found")
    return {"message": "Homework deleted successfully"}

# ============== RISALE READING ROUTES ==============

@api_router.post("/risale-readings", response_model=dict)
async def create_risale_reading(reading: RisaleReadingCreate):
    reading_dict = reading.dict()
    reading_dict['date'] = datetime.utcnow()
    result = await db.risale_readings.insert_one(reading_dict)
    reading_dict['_id'] = str(result.inserted_id)
    return serialize_doc(reading_dict)

@api_router.get("/risale-readings/student/{student_id}", response_model=List[dict])
async def get_student_risale_readings(student_id: str):
    readings = await db.risale_readings.find(
        {"student_id": student_id},
        {"student_id": 1, "risale_name": 1, "pages": 1, "notes": 1, "date": 1}
    ).sort('date', -1).limit(200).to_list(200)
    return [serialize_doc(r) for r in readings]

@api_router.delete("/risale-readings/{reading_id}")
async def delete_risale_reading(reading_id: str):
    result = await db.risale_readings.delete_one({"_id": ObjectId(reading_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Reading not found")
    return {"message": "Reading deleted successfully"}

# ============== ATTENDANCE ROUTES ==============

@api_router.post("/attendance", response_model=dict)
async def create_attendance(attendance: AttendanceCreate):
    attendance_dict = attendance.dict()
    result = await db.attendance.insert_one(attendance_dict)
    attendance_dict['_id'] = str(result.inserted_id)
    return serialize_doc(attendance_dict)

@api_router.get("/attendance/student/{student_id}", response_model=List[dict])
async def get_student_attendance(student_id: str):
    attendance = await db.attendance.find(
        {"student_id": student_id},
        {"student_id": 1, "date": 1, "status": 1, "notes": 1}
    ).sort('date', -1).limit(200).to_list(200)
    return [serialize_doc(a) for a in attendance]

@api_router.get("/attendance/date/{date_str}", response_model=List[dict])
async def get_attendance_by_date(date_str: str):
    # Parse date string (YYYY-MM-DD)
    try:
        target_date = datetime.fromisoformat(date_str)
        start_date = target_date.replace(hour=0, minute=0, second=0, microsecond=0)
        end_date = target_date.replace(hour=23, minute=59, second=59, microsecond=999999)
        
        attendance = await db.attendance.find(
            {"date": {"$gte": start_date, "$lte": end_date}},
            {"student_id": 1, "date": 1, "status": 1, "notes": 1}
        ).limit(500).to_list(500)
        return [serialize_doc(a) for a in attendance]
    except:
        raise HTTPException(status_code=400, detail="Invalid date format")

@api_router.delete("/attendance/{attendance_id}")
async def delete_attendance(attendance_id: str):
    result = await db.attendance.delete_one({"_id": ObjectId(attendance_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Attendance not found")
    return {"message": "Attendance deleted successfully"}

# ============== STATISTICS ROUTES ==============

@api_router.get("/statistics/overview")
async def get_overview_statistics():
    total_students = await db.students.count_documents({})
    total_ezber_programs = await db.ezber_programs.count_documents({})
    
    # Get today's attendance
    today = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    today_attendance = await db.attendance.count_documents({
        "date": {"$gte": today},
        "status": "present"
    })
    
    return {
        "total_students": total_students,
        "total_ezber_programs": total_ezber_programs,
        "today_attendance": today_attendance
    }

@api_router.get("/statistics/student/{student_id}")
async def get_student_statistics(student_id: str):
    # Count records
    ezber_count = await db.ezber_records.count_documents({"student_id": student_id})
    quran_count = await db.quran_readings.count_documents({"student_id": student_id})
    homework_count = await db.homework.count_documents({"student_id": student_id})
    risale_count = await db.risale_readings.count_documents({"student_id": student_id})
    
    # Attendance stats
    total_attendance = await db.attendance.count_documents({"student_id": student_id})
    present_count = await db.attendance.count_documents({
        "student_id": student_id,
        "status": "present"
    })
    
    # Ezber status breakdown
    ezber_completed = await db.ezber_records.count_documents({
        "student_id": student_id,
        "status": "tamamlandı"
    })
    
    return {
        "ezber_count": ezber_count,
        "ezber_completed": ezber_completed,
        "quran_count": quran_count,
        "homework_count": homework_count,
        "risale_count": risale_count,
        "attendance_rate": round((present_count / total_attendance * 100) if total_attendance > 0 else 0, 1)
    }

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
