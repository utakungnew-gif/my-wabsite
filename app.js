// 1. ดึงข้อมูลเก่าจาก localStorage (ถ้าเปิดครั้งแรกยังไม่มีข้อมูล ให้ใช้ Array ว่าง [])
let tasks = JSON.parse(localStorage.getItem('studyTasks')) || [];
let editTaskId = null; // ตัวแปรเก็บ ID ของงานที่กำลังแก้ไข (ถ้าไม่ได้แก้ไขจะเป็น null)

// 2. อ้างอิง Elements จากหน้า HTML
const taskForm = document.getElementById('task-form');
const formTitle = document.getElementById('form-title');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');
const taskList = document.getElementById('task-list');
const taskCount = document.getElementById('task-count');

// 3. ฟังก์ชันบันทึกข้อมูลลง localStorage
function saveTasks() {
  localStorage.setItem('studyTasks', JSON.stringify(tasks));
}

// 4. ฟังก์ชันแสดงผลรายการงานทั้งหมดขึ้นหน้าจอ
function renderTasks() {
  // อัปเดตตัวเลขจำนวนงานมุมขวาบน
  taskCount.textContent = tasks.length;

  // ล้างรายการเก่าบนหน้าจอก่อนวาดใหม่
  taskList.innerHTML = '';

  // กรณีไม่มีงานเลย
  if (tasks.length === 0) {
    taskList.innerHTML = '<p class="empty-msg">ยังไม่มีรายการงาน เริ่มเพิ่มงานแรกของคุณด้านบนเลย!</p>';
    return;
  }

  // วนลูปสร้างการ์ดงานทีละชิ้น
  tasks.forEach((task) => {
    const card = document.createElement('div');
    card.className = 'task-card';

    // แปลงค่า Status เป็นภาษาไทยสำหรับแสดงผล
    const statusText = {
      'To Do': 'ยังไม่เริ่ม',
      'In Progress': 'กำลังทำ',
      'Done': 'เสร็จแล้ว'
    }[task.status];

    // สร้างโครงสร้าง HTML ของการ์ดงาน
    card.innerHTML = `
      <div class="task-info">
        <div class="task-header">
          <h3 class="${task.status === 'Done' ? 'text-done' : ''}">${task.title}</h3>
          <span class="badge priority-${task.priority.toLowerCase()}">${task.priority}</span>
          <span class="badge status-${task.status.toLowerCase().replace(' ', '-')}">${statusText}</span>
        </div>
        <p class="task-subject">วิชา: <strong>${task.subject}</strong> | กำหนดส่ง: <strong>${task.deadline}</strong></p>
        ${task.note ? `<p class="task-note">หมายเหตุ: ${task.note}</p>` : ''}
      </div>
      <div class="task-actions">
        <button class="btn-edit" onclick="editTask(${task.id})">แก้ไข</button>
        <button class="btn-delete" onclick="deleteTask(${task.id})">ลบ</button>
      </div>
    `;

    taskList.appendChild(card);
  });
}

// 5. จัดการเมื่อกดปุ่ม Submit ฟอร์ม (ทั้งเพิ่มงานใหม่ และ อัปเดตงานเดิม)
taskForm.addEventListener('submit', function (e) {
  e.preventDefault(); // ป้องกันไม่ให้หน้าเว็บรีเฟรชตอนกด Submit

  // อ่านค่าจากช่องกรอกข้อมูลทั้งหมด
  const title = document.getElementById('title').value.trim();
  const subject = document.getElementById('subject').value.trim();
  const deadline = document.getElementById('deadline').value;
  const priority = document.getElementById('priority').value;
  const status = document.getElementById('status').value;
  const note = document.getElementById('note').value.trim();

  if (editTaskId === null) {
    // โหมดเพิ่มงานใหม่: สร้าง Object งานใหม่
    const newTask = {
      id: Date.now(), // ใช้เวลาปัจจุบันเป็น ID ที่ไม่ซ้ำกัน
      title,
      subject,
      deadline,
      priority,
      status,
      note
    };
    tasks.push(newTask);
  } else {
    // โหมดแก้ไขงาน: ค้นหางานเดิมแล้วอัปเดตข้อมูล
    const index = tasks.findIndex((t) => t.id === editTaskId);
    if (index !== -1) {
      tasks[index] = {
        ...tasks[index],
        title,
        subject,
        deadline,
        priority,
        status,
        note
      };
    }
    cancelEdit(); // ออกจากโหมดแก้ไขเมื่ออัปเดตเสร็จ
  }

  saveTasks();   // บันทึกลง localStorage
  renderTasks(); // อัปเดตหน้าจอ
  taskForm.reset(); // ล้างช่องกรอกข้อมูล
});

// 6. ฟังก์ชันเข้าสู่โหมดแก้ไขงาน (ถูกเรียกเมื่อกดปุ่ม "แก้ไข")
function editTask(id) {
  const task = tasks.find((t) => t.id === id);
  if (!task) return;

  // นำข้อมูลเดิมไปใส่กลับในฟอร์ม
  document.getElementById('title').value = task.title;
  document.getElementById('subject').value = task.subject;
  document.getElementById('deadline').value = task.deadline;
  document.getElementById('priority').value = task.priority;
  document.getElementById('status').value = task.status;
  document.getElementById('note').value = task.note;

  // เปลี่ยนหน้าตาฟอร์มเป็นโหมดแก้ไข
  editTaskId = id;
  formTitle.textContent = 'แก้ไขงาน';
  submitBtn.textContent = 'อัปเดต';
  cancelBtn.classList.remove('hidden'); // แสดงปุ่มยกเลิก

  // เลื่อนหน้าจอขึ้นไปที่ฟอร์ม
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 7. ฟังก์ชันยกเลิกการแก้ไข (ตรงกับ onclick="cancelEdit()" ใน HTML)
function cancelEdit() {
  editTaskId = null;
  formTitle.textContent = 'เพิ่มงานใหม่';
  submitBtn.textContent = 'เพิ่มงาน';
  cancelBtn.classList.add('hidden'); // ซ่อนปุ่มยกเลิก
  taskForm.reset();
}

// 8. ฟังก์ชันลบงาน (ถูกเรียกเมื่อกดปุ่ม "ลบ")
function deleteTask(id) {
  if (confirm('ต้องการลบงานนี้ใช่หรือไม่?')) {
    tasks = tasks.filter((t) => t.id !== id);
    if (editTaskId === id) {
      cancelEdit(); // ถ้ายืนยันลบงานที่กำลังเปิดแก้ไขอยู่ ให้ยกเลิกโหมดแก้ไขด้วย
    }
    saveTasks();
    renderTasks();
  }
}

// 9. สั่งแสดงผลข้อมูลทันทีที่เปิดหน้าเว็บ
renderTasks();