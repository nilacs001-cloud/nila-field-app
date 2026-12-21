# แอปใบงานหน้างาน NILA (PWA + LINE)

ที่นี่เก็บเฉพาะ **หน้าจอแอป** ไม่มีข้อมูลใบงาน รหัสผ่าน หรือรหัสลับใดๆ
ข้อมูลทั้งหมดยังอยู่ใน Google Sheets / Drive และ Apps Script ตรวจสิทธิ์ทุกคำขอเหมือนเดิม

## ไฟล์
| ไฟล์ | หน้าที่ |
|---|---|
| `index.html` · `app.css` · `app.js` | หน้าแอป (สร้างจาก App.html ตัวเดียวกับในระบบ) |
| `config.js` | ลิงก์หลังบ้าน (`apiUrl`) และ LIFF ID (`liffId`) แก้ที่ไฟล์นี้ไฟล์เดียว |
| `manifest.webmanifest` · `icons/` | ชื่อแอป ไอคอน โลโก้ และการเปิดแบบแอปเมื่อติดตั้งลงหน้าจอโฮม |
| `sw.js` | เก็บหน้าแอปไว้ในเครื่อง ให้เปิดได้ตอนไม่มีสัญญาณ |
| `.nojekyll` | ให้ GitHub Pages ส่งไฟล์ออกไปตามที่เป็น |

## เปิดใช้ GitHub Pages
Settings → Pages → Source: *Deploy from a branch* → Branch `main` / `(root)` → Save
จากนั้นแอปจะอยู่ที่ `https://nilacs001-cloud.github.io/nila-field-app/`

## เปิดใน LINE (LIFF)
1. LINE Developers → channel แบบ LINE Login → แท็บ LIFF → Add
   - Size: **Full**
   - Endpoint URL: ลิงก์แอปข้างบน
   - Scope: `openid`
2. คัดลอก LIFF ID ไปใส่ใน `config.js` ที่ `"liffId"`
3. LINE Official Account Manager → Rich menu → เพิ่มปุ่มลิงก์ไปที่ `https://liff.line.me/<LIFF ID>`

## เมื่อแก้หน้าแอป
1. สร้างไฟล์ใหม่ด้วยคำสั่ง `python3 pwa/build_pwa.py App.html pwa/dist <apiUrl> <liffId>` (อยู่ในชุดซอร์สของระบบ)
2. อัปโหลดไฟล์ที่ได้ทับของเดิม

ทุกครั้งที่สร้างใหม่ ให้เปลี่ยน `VER` ใน build_pwa.py ด้วย มือถือที่ติดตั้งแอปไว้จะได้โหลดหน้าใหม่
