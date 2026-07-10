# เป๋าสิทธิ์ — AI Proactive Welfare Platform

เป๋าสิทธิ์ไม่ใช่เว็บเช็กสิทธิ์ทั่วไป  
แต่เป็นระบบที่ทำให้ “เมืองค้นหาประชาชนที่ควรได้รับสิทธิ์”  
แทนการให้ประชาชนต้องค้นหาและยื่นเอกสารเอง

## Core Idea

Bangkok should find people.  
People shouldn't have to find welfare.

หรือ

เมืองควรหาคนเจอ  
ไม่ใช่ให้คนหาสิทธิ์เอง

## Product Vision

สร้างต้นแบบระบบสวัสดิการเชิงรุกสำหรับกรุงเทพฯ  
ที่ใช้ AI, Open Data, GIS และข้อมูลประชาชน  
เพื่อค้นหาผู้มีสิทธิ์โดยอัตโนมัติ  
เตรียมเอกสารให้เจ้าหน้าที่ตรวจสอบ  
และส่งมอบสิทธิ์ถึงประชาชนโดยไม่ต้องเริ่มจากการยื่นคำร้อง

## Demo Flow

### 1. Splash / Opening

ภาพเมืองกรุงเทพ  
ข้อความหลัก:

Bangkok should find people.  
People shouldn't have to find welfare.

ปุ่ม:

Start Demo

จุดประสงค์ของหน้านี้:
ทำให้กรรมการเข้าใจทันทีว่านี่ไม่ใช่เว็บเช็กสิทธิ์  
แต่คือ AI Proactive Welfare Platform

### 2. Problem

แสดงปัญหาของประชาชนและเจ้าหน้าที่

ประชาชน:
- ไม่รู้ว่าตัวเองมีสิทธิ์
- ต้องกรอกเอกสารหลายรอบ
- ต้องเดินเรื่องเอง
- คนเปราะบางจำนวนมากตกหล่น

เจ้าหน้าที่:
- ต้องตรวจเอกสารทีละคน
- ข้อมูลกระจัดกระจาย
- ใช้เวลานาน
- ไม่มีระบบช่วยคัดกรองเชิงรุก

### 3. Solution Overview

แสดงภาพรวมระบบ:

Law / Budget Ordinance  
→ AI Legal Parser  
→ JSON Eligibility Rules  
→ Spatial & Profile Matching  
→ Auto-Dossier  
→ Officer Approval  
→ PromptPay / Community Delivery

### 4. Citizen Story

จำลองเคสคุณอาร์ม

คุณอาร์ม:
- อายุ 28 ปี
- ว่างงาน
- มีลูก 1 คน
- อาศัยอยู่ในกรุงเทพฯ

ระบบตรวจพบว่าเขาเข้าเกณฑ์ได้รับเงินช่วยเหลือครอบครัว  
โดยไม่ต้องกรอกฟอร์มหรือยื่นเอกสารเอง

### 5. Officer Dashboard

เจ้าหน้าที่เห็นรายชื่อที่ AI คัดกรองมาให้

ข้อมูลที่แสดง:
- ชื่อประชาชน
- สิทธิ์ที่เข้าเกณฑ์
- เหตุผลที่เข้าเกณฑ์
- Eligibility Score
- สถานะเอกสาร
- ปุ่ม Review / Approve

### 6. System Pipeline

แสดงการทำงาน 4 ขั้นตอน:

1. Read & Encode  
AI แปลงกฎหมายและข้อบัญญัติเป็น JSON Logic

2. Spatial & Profile Match  
ระบบจับคู่เงื่อนไขกับข้อมูลประชากรและ GIS

3. Auto-Dossier Generation  
AI สร้างร่างแฟ้มคำขออนุมัติให้เจ้าหน้าที่

4. Zero-UI Fulfillment  
ระบบส่งมอบสิทธิ์ผ่าน PromptPay, SMS หรือ LINE OA

### 7. Impact

ตัวชี้วัดที่ต้องการสื่อ:
- 0% citizen effort
- ลดคนตกหล่น
- ลดภาระเอกสาร
- ลดเวลาตรวจสอบ
- เพิ่มความแม่นยำในการส่งมอบสวัสดิการ

## MVP Scope

ต้นแบบนี้จะยังไม่เชื่อมต่อระบบราชการจริง  
แต่จะจำลอง Flow หลักให้เห็นว่า:

1. ระบบอ่านกฎ
2. ระบบจับคู่ประชาชน
3. ระบบสร้างแฟ้ม
4. เจ้าหน้าที่อนุมัติ
5. ประชาชนได้รับแจ้งเตือน

## Pages

- `/` Splash / Opening
- `/problem`
- `/solution`
- `/citizen-demo`
- `/officer-dashboard`
- `/system-pipeline`
- `/impact`

## Design Direction

- Apple-like
- Clean
- Trustworthy
- Civic technology
- Soft blue / cyan / white
- Large typography
- Smooth scrolling
- Minimal dashboard
- Human-centered storytelling

## Tech Stack

- Vite
- React
- Tailwind CSS
- JSON mock data
- Rule-based matching simulation

## Important Principle

This project is not about making people search for welfare.

It is about making the city discover people who deserve support.