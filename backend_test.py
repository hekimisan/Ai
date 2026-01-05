#!/usr/bin/env python3
"""
Comprehensive Backend API Testing for Şimdi Education Tracking App
Tests all CRUD operations, cascading deletes, and statistics endpoints
"""

import requests
import json
import base64
from datetime import datetime, timedelta
import sys

# Configuration
BASE_URL = "https://kurs-izleyici.preview.emergentagent.com/api"
HEADERS = {"Content-Type": "application/json"}

class TestResults:
    def __init__(self):
        self.passed = 0
        self.failed = 0
        self.errors = []
    
    def log_success(self, test_name):
        print(f"✅ {test_name}")
        self.passed += 1
    
    def log_failure(self, test_name, error):
        print(f"❌ {test_name}: {error}")
        self.failed += 1
        self.errors.append(f"{test_name}: {error}")
    
    def summary(self):
        total = self.passed + self.failed
        print(f"\n{'='*50}")
        print(f"TEST SUMMARY: {self.passed}/{total} passed")
        if self.errors:
            print(f"\nFAILED TESTS:")
            for error in self.errors:
                print(f"  - {error}")
        print(f"{'='*50}")

def make_request(method, endpoint, data=None, expected_status=200):
    """Make HTTP request and handle errors"""
    url = f"{BASE_URL}{endpoint}"
    try:
        if method == "GET":
            response = requests.get(url, headers=HEADERS, timeout=10)
        elif method == "POST":
            response = requests.post(url, headers=HEADERS, json=data, timeout=10)
        elif method == "PUT":
            response = requests.put(url, headers=HEADERS, json=data, timeout=10)
        elif method == "DELETE":
            response = requests.delete(url, headers=HEADERS, timeout=10)
        
        if response.status_code != expected_status:
            return None, f"Expected {expected_status}, got {response.status_code}: {response.text}"
        
        if response.status_code == 204:
            return {}, None
        
        return response.json(), None
    except requests.exceptions.RequestException as e:
        return None, f"Request failed: {str(e)}"
    except json.JSONDecodeError as e:
        return None, f"JSON decode error: {str(e)}"

def test_students_crud(results):
    """Test Student CRUD operations"""
    print("\n🧑‍🎓 Testing Student CRUD Operations...")
    
    # Test data
    student_data = {
        "name": "Ahmet",
        "surname": "Yılmaz", 
        "phone": "05551234567",
        "school": "İmam Hatip Lisesi",
        "class_name": "9-A",
        "notes": "Çok başarılı öğrenci"
    }
    
    # CREATE Student
    student, error = make_request("POST", "/students", student_data, 200)
    if error:
        results.log_failure("Create Student", error)
        return None
    
    if not student or "_id" not in student:
        results.log_failure("Create Student", "No student ID returned")
        return None
    
    student_id = student["_id"]
    results.log_success("Create Student")
    
    # READ Students (list)
    students, error = make_request("GET", "/students")
    if error:
        results.log_failure("Get Students List", error)
    elif not isinstance(students, list) or len(students) == 0:
        results.log_failure("Get Students List", "No students returned")
    else:
        results.log_success("Get Students List")
    
    # READ Single Student
    single_student, error = make_request("GET", f"/students/{student_id}")
    if error:
        results.log_failure("Get Single Student", error)
    elif single_student["_id"] != student_id:
        results.log_failure("Get Single Student", "Wrong student returned")
    else:
        results.log_success("Get Single Student")
    
    # UPDATE Student
    update_data = student_data.copy()
    update_data["notes"] = "Güncellenen not"
    updated_student, error = make_request("PUT", f"/students/{student_id}", update_data)
    if error:
        results.log_failure("Update Student", error)
    elif updated_student["notes"] != "Güncellenen not":
        results.log_failure("Update Student", "Update not applied")
    else:
        results.log_success("Update Student")
    
    return student_id

def test_ezber_programs_crud(results):
    """Test Ezber Programs CRUD operations"""
    print("\n📖 Testing Ezber Programs CRUD Operations...")
    
    program_data = {
        "name": "Kısa Sureler Programı",
        "description": "Kısa surelerin ezberlenmesi için program",
        "type": "sure"
    }
    
    # CREATE Program
    program, error = make_request("POST", "/ezber-programs", program_data)
    if error:
        results.log_failure("Create Ezber Program", error)
        return None
    
    program_id = program["_id"]
    results.log_success("Create Ezber Program")
    
    # READ Programs
    programs, error = make_request("GET", "/ezber-programs")
    if error:
        results.log_failure("Get Ezber Programs", error)
    elif not isinstance(programs, list):
        results.log_failure("Get Ezber Programs", "Invalid response format")
    else:
        results.log_success("Get Ezber Programs")
    
    return program_id

def test_ezber_records_crud(results, student_id, program_id):
    """Test Ezber Records CRUD operations"""
    print("\n📝 Testing Ezber Records CRUD Operations...")
    
    if not student_id or not program_id:
        results.log_failure("Ezber Records Test", "Missing student_id or program_id")
        return
    
    record_data = {
        "student_id": student_id,
        "program_id": program_id,
        "sure_name": "Al-Fatiha",
        "ayet_start": 1,
        "ayet_end": 7,
        "status": "tamamlandı",
        "quality": "çok iyi",
        "notes": "Mükemmel ezber"
    }
    
    # CREATE Record
    record, error = make_request("POST", "/ezber-records", record_data)
    if error:
        results.log_failure("Create Ezber Record", error)
        return
    
    record_id = record["_id"]
    results.log_success("Create Ezber Record")
    
    # READ Student Records
    records, error = make_request("GET", f"/ezber-records/student/{student_id}")
    if error:
        results.log_failure("Get Student Ezber Records", error)
    elif not isinstance(records, list):
        results.log_failure("Get Student Ezber Records", "Invalid response format")
    else:
        results.log_success("Get Student Ezber Records")
    
    # UPDATE Record
    update_data = record_data.copy()
    update_data["quality"] = "iyi"
    updated_record, error = make_request("PUT", f"/ezber-records/{record_id}", update_data)
    if error:
        results.log_failure("Update Ezber Record", error)
    elif updated_record["quality"] != "iyi":
        results.log_failure("Update Ezber Record", "Update not applied")
    else:
        results.log_success("Update Ezber Record")
    
    # DELETE Record
    _, error = make_request("DELETE", f"/ezber-records/{record_id}")
    if error:
        results.log_failure("Delete Ezber Record", error)
    else:
        results.log_success("Delete Ezber Record")

def test_quran_readings_crud(results, student_id):
    """Test Quran Reading CRUD operations"""
    print("\n📚 Testing Quran Reading CRUD Operations...")
    
    if not student_id:
        results.log_failure("Quran Reading Test", "Missing student_id")
        return
    
    reading_data = {
        "student_id": student_id,
        "sure_name": "Al-Baqarah",
        "ayet_range": "1-10",
        "quality": "iyi",
        "notes": "Güzel okuma"
    }
    
    # CREATE Reading
    reading, error = make_request("POST", "/quran-readings", reading_data)
    if error:
        results.log_failure("Create Quran Reading", error)
        return
    
    reading_id = reading["_id"]
    results.log_success("Create Quran Reading")
    
    # READ Student Readings
    readings, error = make_request("GET", f"/quran-readings/student/{student_id}")
    if error:
        results.log_failure("Get Student Quran Readings", error)
    elif not isinstance(readings, list):
        results.log_failure("Get Student Quran Readings", "Invalid response format")
    else:
        results.log_success("Get Student Quran Readings")
    
    # DELETE Reading
    _, error = make_request("DELETE", f"/quran-readings/{reading_id}")
    if error:
        results.log_failure("Delete Quran Reading", error)
    else:
        results.log_success("Delete Quran Reading")

def test_homework_crud(results, student_id):
    """Test Homework CRUD operations with file upload"""
    print("\n📋 Testing Homework CRUD Operations...")
    
    if not student_id:
        results.log_failure("Homework Test", "Missing student_id")
        return
    
    # Create mock base64 file content
    mock_file_content = "Bu bir test dosyasıdır"
    mock_base64 = base64.b64encode(mock_file_content.encode()).decode()
    
    homework_data = {
        "student_id": student_id,
        "title": "Matematik Ödevi",
        "description": "Sayfa 45-50 problemleri",
        "due_date": (datetime.utcnow() + timedelta(days=7)).isoformat(),
        "file_base64": mock_base64,
        "status": "beklemede"
    }
    
    # CREATE Homework
    homework, error = make_request("POST", "/homework", homework_data)
    if error:
        results.log_failure("Create Homework", error)
        return
    
    homework_id = homework["_id"]
    results.log_success("Create Homework")
    
    # READ Student Homework
    homeworks, error = make_request("GET", f"/homework/student/{student_id}")
    if error:
        results.log_failure("Get Student Homework", error)
    elif not isinstance(homeworks, list):
        results.log_failure("Get Student Homework", "Invalid response format")
    else:
        results.log_success("Get Student Homework")
    
    # UPDATE Homework (mark as completed)
    update_data = homework_data.copy()
    update_data["status"] = "tamamlandı"
    updated_homework, error = make_request("PUT", f"/homework/{homework_id}", update_data)
    if error:
        results.log_failure("Update Homework", error)
    elif updated_homework["status"] != "tamamlandı":
        results.log_failure("Update Homework", "Status not updated")
    elif "submitted_date" not in updated_homework:
        results.log_failure("Update Homework", "Submitted date not set")
    else:
        results.log_success("Update Homework")
    
    # DELETE Homework
    _, error = make_request("DELETE", f"/homework/{homework_id}")
    if error:
        results.log_failure("Delete Homework", error)
    else:
        results.log_success("Delete Homework")

def test_risale_readings_crud(results, student_id):
    """Test Risale Reading CRUD operations"""
    print("\n📜 Testing Risale Reading CRUD Operations...")
    
    if not student_id:
        results.log_failure("Risale Reading Test", "Missing student_id")
        return
    
    reading_data = {
        "student_id": student_id,
        "risale_name": "Sözler",
        "pages": "1-10",
        "notes": "İlk 10 sayfa okundu"
    }
    
    # CREATE Reading
    reading, error = make_request("POST", "/risale-readings", reading_data)
    if error:
        results.log_failure("Create Risale Reading", error)
        return
    
    reading_id = reading["_id"]
    results.log_success("Create Risale Reading")
    
    # READ Student Readings
    readings, error = make_request("GET", f"/risale-readings/student/{student_id}")
    if error:
        results.log_failure("Get Student Risale Readings", error)
    elif not isinstance(readings, list):
        results.log_failure("Get Student Risale Readings", "Invalid response format")
    else:
        results.log_success("Get Student Risale Readings")
    
    # DELETE Reading
    _, error = make_request("DELETE", f"/risale-readings/{reading_id}")
    if error:
        results.log_failure("Delete Risale Reading", error)
    else:
        results.log_success("Delete Risale Reading")

def test_attendance_crud(results, student_id):
    """Test Attendance CRUD operations with date filtering"""
    print("\n✅ Testing Attendance CRUD Operations...")
    
    if not student_id:
        results.log_failure("Attendance Test", "Missing student_id")
        return
    
    today = datetime.utcnow()
    attendance_data = {
        "student_id": student_id,
        "date": today.isoformat(),
        "status": "present",
        "notes": "Zamanında geldi"
    }
    
    # CREATE Attendance
    attendance, error = make_request("POST", "/attendance", attendance_data)
    if error:
        results.log_failure("Create Attendance", error)
        return
    
    attendance_id = attendance["_id"]
    results.log_success("Create Attendance")
    
    # READ Student Attendance
    attendances, error = make_request("GET", f"/attendance/student/{student_id}")
    if error:
        results.log_failure("Get Student Attendance", error)
    elif not isinstance(attendances, list):
        results.log_failure("Get Student Attendance", "Invalid response format")
    else:
        results.log_success("Get Student Attendance")
    
    # READ Attendance by Date
    date_str = today.strftime("%Y-%m-%d")
    date_attendances, error = make_request("GET", f"/attendance/date/{date_str}")
    if error:
        results.log_failure("Get Attendance by Date", error)
    elif not isinstance(date_attendances, list):
        results.log_failure("Get Attendance by Date", "Invalid response format")
    else:
        results.log_success("Get Attendance by Date")
    
    # DELETE Attendance
    _, error = make_request("DELETE", f"/attendance/{attendance_id}")
    if error:
        results.log_failure("Delete Attendance", error)
    else:
        results.log_success("Delete Attendance")

def test_statistics_endpoints(results, student_id):
    """Test Statistics endpoints"""
    print("\n📊 Testing Statistics Endpoints...")
    
    # Overview Statistics
    stats, error = make_request("GET", "/statistics/overview")
    if error:
        results.log_failure("Get Overview Statistics", error)
    elif not isinstance(stats, dict):
        results.log_failure("Get Overview Statistics", "Invalid response format")
    elif "total_students" not in stats:
        results.log_failure("Get Overview Statistics", "Missing total_students field")
    else:
        results.log_success("Get Overview Statistics")
    
    # Student Statistics
    if student_id:
        student_stats, error = make_request("GET", f"/statistics/student/{student_id}")
        if error:
            results.log_failure("Get Student Statistics", error)
        elif not isinstance(student_stats, dict):
            results.log_failure("Get Student Statistics", "Invalid response format")
        elif "ezber_count" not in student_stats:
            results.log_failure("Get Student Statistics", "Missing ezber_count field")
        else:
            results.log_success("Get Student Statistics")

def test_cascading_deletes(results, student_id, program_id):
    """Test cascading deletes when student is deleted"""
    print("\n🗑️ Testing Cascading Deletes...")
    
    if not student_id or not program_id:
        results.log_failure("Cascading Delete Test", "Missing student_id or program_id")
        return
    
    # Create records for the student
    ezber_data = {
        "student_id": student_id,
        "program_id": program_id,
        "sure_name": "Al-Ikhlas",
        "status": "başladı"
    }
    
    quran_data = {
        "student_id": student_id,
        "sure_name": "Al-Falaq",
        "quality": "iyi"
    }
    
    homework_data = {
        "student_id": student_id,
        "title": "Test Ödevi",
        "status": "beklemede"
    }
    
    risale_data = {
        "student_id": student_id,
        "risale_name": "Mektubat",
        "pages": "1-5"
    }
    
    attendance_data = {
        "student_id": student_id,
        "date": datetime.utcnow().isoformat(),
        "status": "present"
    }
    
    # Create all records
    ezber_record, _ = make_request("POST", "/ezber-records", ezber_data)
    quran_record, _ = make_request("POST", "/quran-readings", quran_data)
    homework_record, _ = make_request("POST", "/homework", homework_data)
    risale_record, _ = make_request("POST", "/risale-readings", risale_data)
    attendance_record, _ = make_request("POST", "/attendance", attendance_data)
    
    # Delete student (should cascade delete all related records)
    _, error = make_request("DELETE", f"/students/{student_id}")
    if error:
        results.log_failure("Delete Student (Cascading)", error)
        return
    
    results.log_success("Delete Student (Cascading)")
    
    # Verify related records are deleted
    ezber_records, _ = make_request("GET", f"/ezber-records/student/{student_id}")
    quran_records, _ = make_request("GET", f"/quran-readings/student/{student_id}")
    homework_records, _ = make_request("GET", f"/homework/student/{student_id}")
    risale_records, _ = make_request("GET", f"/risale-readings/student/{student_id}")
    attendance_records, _ = make_request("GET", f"/attendance/student/{student_id}")
    
    if (ezber_records and len(ezber_records) > 0):
        results.log_failure("Cascading Delete", "Ezber records not deleted")
    elif (quran_records and len(quran_records) > 0):
        results.log_failure("Cascading Delete", "Quran records not deleted")
    elif (homework_records and len(homework_records) > 0):
        results.log_failure("Cascading Delete", "Homework records not deleted")
    elif (risale_records and len(risale_records) > 0):
        results.log_failure("Cascading Delete", "Risale records not deleted")
    elif (attendance_records and len(attendance_records) > 0):
        results.log_failure("Cascading Delete", "Attendance records not deleted")
    else:
        results.log_success("Verify Cascading Delete")

def test_error_handling(results):
    """Test error handling for invalid requests"""
    print("\n⚠️ Testing Error Handling...")
    
    # Test invalid student ID
    _, error = make_request("GET", "/students/invalid_id", expected_status=400)
    if not error:
        results.log_success("Invalid Student ID Error Handling")
    else:
        # Some APIs might return 404 instead of 400, which is also acceptable
        _, error = make_request("GET", "/students/invalid_id", expected_status=404)
        if not error:
            results.log_success("Invalid Student ID Error Handling")
        else:
            results.log_failure("Invalid Student ID Error Handling", "No proper error response")
    
    # Test invalid date format
    _, error = make_request("GET", "/attendance/date/invalid-date", expected_status=400)
    if not error:
        results.log_success("Invalid Date Format Error Handling")
    else:
        results.log_failure("Invalid Date Format Error Handling", "No proper error response")

def main():
    """Main test execution"""
    print("🚀 Starting Comprehensive Backend API Testing...")
    print(f"Base URL: {BASE_URL}")
    
    results = TestResults()
    
    # Test basic connectivity
    try:
        response = requests.get(f"{BASE_URL}/students", timeout=5)
        print(f"✅ Backend connectivity: {response.status_code}")
    except Exception as e:
        print(f"❌ Backend connectivity failed: {e}")
        return
    
    # Run all tests
    student_id = test_students_crud(results)
    program_id = test_ezber_programs_crud(results)
    
    if student_id and program_id:
        test_ezber_records_crud(results, student_id, program_id)
        test_quran_readings_crud(results, student_id)
        test_homework_crud(results, student_id)
        test_risale_readings_crud(results, student_id)
        test_attendance_crud(results, student_id)
        test_statistics_endpoints(results, student_id)
        test_cascading_deletes(results, student_id, program_id)
    
    test_error_handling(results)
    
    # Clean up any remaining test data
    if program_id:
        make_request("DELETE", f"/ezber-programs/{program_id}")
    
    results.summary()
    
    # Exit with error code if tests failed
    if results.failed > 0:
        sys.exit(1)

if __name__ == "__main__":
    main()