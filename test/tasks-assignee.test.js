const test = require('node:test');
const assert = require('node:assert/strict');
const { startApp } = require('./helpers');

const TASKS = [
  { id: 1, title: 'Duyệt giao diện', assignee_id: 3, due_date: '2026-12-01', done: true },
  { id: 2, title: 'Chuẩn bị demo', assignee_id: 2, due_date: '2026-12-10', done: false },
  { id: 3, title: 'Gửi báo cáo tuần', assignee_id: 2, due_date: '2026-12-15', done: false },
  { id: 4, title: 'Sửa lỗi đăng nhập', assignee_id: 3, due_date: '2026-12-14', done: false },
];

test('GET /tasks?assignee_id lọc đúng việc theo người phụ trách và giữ thứ tự', async () => {
  const app = await startApp({ tasks: TASKS });
  try {
    const res = await app.call('GET', '/tasks?assignee_id=2');
    assert.equal(res.status, 200);
    assert.deepEqual(res.body.map(t => t.id), [2, 3]);
    assert.deepEqual((await app.call('GET', '/tasks')).body.map(t => t.id), [1, 2, 3, 4]);
  } finally {
    await app.close();
  }
});

test('GET /tasks kết hợp assignee_id với done', async () => {
  const app = await startApp({ tasks: TASKS });
  try {
    const open = await app.call('GET', '/tasks?assignee_id=3&done=false');
    assert.equal(open.status, 200);
    assert.deepEqual(open.body.map(t => t.id), [4]);

    const done = await app.call('GET', '/tasks?assignee_id=3&done=true');
    assert.equal(done.status, 200);
    assert.deepEqual(done.body.map(t => t.id), [1]);
  } finally {
    await app.close();
  }
});

test('GET /tasks?assignee_id sai định dạng trả 400 INVALID_QUERY, giữ nguyên dữ liệu', async () => {
  const app = await startApp({ tasks: TASKS });
  try {
    for (const value of ['abc', '0', '-1']) {
      const res = await app.call('GET', `/tasks?assignee_id=${value}`);
      assert.equal(res.status, 400);
      assert.equal(res.body.error.code, 'INVALID_QUERY');
    }
    assert.deepEqual(app.readTasks(), TASKS);
  } finally {
    await app.close();
  }
});

test('GET /tasks?assignee_id với thành viên không có việc hoặc không tồn tại trả mảng rỗng 200', async () => {
  const app = await startApp({ tasks: TASKS });
  try {
    const empty1 = await app.call('GET', '/tasks?assignee_id=1');
    assert.equal(empty1.status, 200);
    assert.deepEqual(empty1.body, []);

    const empty9 = await app.call('GET', '/tasks?assignee_id=9');
    assert.equal(empty9.status, 200);
    assert.deepEqual(empty9.body, []);
  } finally {
    await app.close();
  }
});
