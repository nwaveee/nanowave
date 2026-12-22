const PROFILE_PREFIX = 'profile:';
const EXAM_PREFIX = 'exam:';

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('벼락치기 타이머')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function getBoard() {
  const store = PropertiesService.getScriptProperties();
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(0)) return readBoard_(store);
  try {
    return readBoard_(store, true);
  } finally {
    lock.releaseLock();
  }
}

function changeBoard(action) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const store = PropertiesService.getScriptProperties();
    const board = readBoard_(store, true);
    if (action.type === 'profile' || action.type === 'renameProfile') {
      const name = clean_(action.name, 24);
      if (!name) throw new Error('이름을 입력해 주세요.');
      const renaming = action.type === 'renameProfile';
      const existing = renaming ? board.find(profile => profile.id === action.profile) : null;
      if (renaming && !existing) throw new Error('이름을 수정할 사람을 찾을 수 없어요.');
      if (board.some(profile => profile.name === name && profile.id !== existing?.id)) throw new Error('이미 있는 이름이에요.');
      if (!renaming && board.length >= 30) throw new Error('최대 30명까지 추가할 수 있어요.');
      const id = existing?.id ?? Utilities.getUuid();
      const created = existing?.created ?? Date.now();
      store.setProperty(PROFILE_PREFIX + id, JSON.stringify({ id, name, created }));
    } else if (action.type === 'removeProfile') {
      const id = action.profile;
      if (typeof id !== 'string' || !/^[a-z0-9-]{1,100}$/i.test(id)) {
        throw new Error('삭제할 사람을 찾을 수 없어요.');
      }
      const examPrefix = EXAM_PREFIX + id + ':';
      store.deleteProperty(PROFILE_PREFIX + id);
      for (const key of store.getKeys()) {
        if (key.startsWith(examPrefix)) store.deleteProperty(key);
      }
    } else {
      const profile = board.find(item => item.id === action.profile);
      if (!profile || typeof action.exam?.id !== 'string' || !/^[a-z0-9-]{1,100}$/i.test(action.exam.id)) {
        throw new Error('일정을 찾을 수 없어요.');
      }
      const id = action.exam.id;
      const key = EXAM_PREFIX + profile.id + ':' + id;
      const existing = profile.exams.find(exam => exam.id === id);
      if (action.type === 'delete') {
        store.deleteProperty(key);
      } else if (action.type === 'save') {
        if (action.editing && !existing) throw new Error('이미 삭제된 일정이에요.');
        if (!existing && profile.exams.length >= 150) throw new Error('한 사람당 일정을 최대 150개 저장할 수 있어요.');
        const name = clean_(action.exam.name, 80);
        const room = clean_(action.exam.room, 80);
        const kind = action.exam.kind === 'assignment' ? 'assignment' : 'exam';
        const timestamp = action.exam.timestamp;
        if (!name || !Number.isSafeInteger(timestamp) || timestamp <= 0 || timestamp > 253402300799999) {
          throw new Error('일정 이름과 일시를 확인해 주세요.');
        }
        if (timestamp <= Date.now()) {
          throw new Error('현재보다 늦은 시간을 입력해 주세요.');
        }
        storeExam_(store, key, { ...existing, id, name, room, timestamp, kind });
      } else {
        if (!existing) throw new Error('이미 삭제되었거나 종료된 일정이에요.');
        const tasks = updateTasks_(existing.tasks ?? [], action);
        storeExam_(store, key, { ...existing, tasks });
      }
    }
    return readBoard_(store);
  } finally {
    lock.releaseLock();
  }
}

function storeExam_(store, key, exam) {
  const data = JSON.stringify(exam);
  if (Utilities.newBlob(data).getBytes().length > 9 * 1024) {
    throw new Error('이 일정의 저장 용량이 가득 찼어요.');
  }
  store.setProperty(key, data);
}

function updateTasks_(tasks, action) {
  const id = action.task?.id;
  if (typeof id !== 'string' || !/^[a-z0-9-]{1,100}$/i.test(id)) throw new Error('태스크를 찾을 수 없어요.');
  const existing = tasks.find(task => task.id === id);
  if (action.type === 'removeTask') return tasks.filter(task => task.id !== id);
  if (action.type === 'taskProgress') {
    if (!existing) throw new Error('이미 삭제된 태스크예요.');
    const progress = action.task.progress;
    if (!Number.isInteger(progress) || progress < 0 || progress > 100) throw new Error('진도율을 확인해 주세요.');
    return tasks.map(task => task === existing ? { ...task, progress } : task);
  }
  if (action.type !== 'saveTask') throw new Error('알 수 없는 요청이에요.');
  if (action.editing && !existing) throw new Error('이미 삭제된 태스크예요.');
  const name = clean_(action.task.name, 60);
  const minutes = action.task.minutes;
  if (!name || !Number.isInteger(minutes) || minutes < 1 || minutes > 59999) {
    throw new Error('태스크 이름과 예상 시간을 확인해 주세요.');
  }
  const task = { id, name, minutes, progress: existing?.progress ?? 0 };
  return existing ? tasks.map(item => item === existing ? task : item) : [...tasks, task];
}

function readBoard_(store, purgeExpired = false) {
  const properties = store.getProperties();
  const profiles = new Map();
  const now = Date.now();
  for (const [key, value] of Object.entries(properties)) {
    if (key.startsWith(PROFILE_PREFIX)) {
      const profile = JSON.parse(value);
      profiles.set(profile.id, { ...profile, exams: [] });
    }
  }
  for (const [key, value] of Object.entries(properties)) {
    if (key.startsWith(EXAM_PREFIX)) {
      const exam = JSON.parse(value);
      if (exam.timestamp <= now) {
        if (purgeExpired) store.deleteProperty(key);
        continue;
      }
      const profile = profiles.get(key.split(':')[1]);
      if (profile) profile.exams.push(exam);
    }
  }
  return Array.from(profiles.values()).sort((a, b) => a.created - b.created || a.id.localeCompare(b.id));
}

function clean_(value, max) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}
