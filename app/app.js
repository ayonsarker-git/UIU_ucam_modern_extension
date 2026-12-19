/*!
 * UCAM Modern — Unofficial Material 3 UI for UIU Portal
 * Author: Ayon Sharker @ayonsarker-git
 * Repository: https://github.com/ayonsarker-git/UIU_ucam_modern_extension.git
 * Copyright (c) 2026 Ayon Sharker. Licensed under the MIT License.
 */
(() => {
  const ICONS = {
    home: '<svg viewBox="0 0 24 24"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/></svg>',
    school: '<svg viewBox="0 0 24 24"><path d="M2 9l10-5 10 5-10 5-10-5z"/><path d="M6 11v5.5c0 1.5 2.7 3 6 3s6-1.5 6-3V11"/></svg>',
    edit: '<svg viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    wallet: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M16 12h2"/></svg>',
    grid: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
    user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 20c1.6-3.6 4.5-5 8-5s6.4 1.4 8 5"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    eye: '<svg viewBox="0 0 24 24"><path d="M2 12s3.8-6 10-6 10 6 10 6-3.8 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="3"/></svg>'
  };

  document.querySelectorAll('[data-icon]').forEach((el) => {
    const key = el.getAttribute('data-icon');
    if (ICONS[key]) el.innerHTML = ICONS[key];
  });

  const SEARCH_INDEX = [
    { title: 'Dashboard', group: 'View', view: 'dashboard' },
    { title: 'Result History & GPA', group: 'Academics', view: 'academics' },
    { title: 'Item-wise Detailed Marks', group: 'UCAM', url: '/Result/ItemWiseDetailsMarksForStudentV2.aspx?mmi=415d552c795d4d494e63' },
    { title: 'Weekly Routine Viewer', group: 'UCAM', url: '/Scheduler/WeeklyRoutineViewer.aspx?mmi=415c5f2c78574d494e63' },
    { title: 'Pre-Advising (New Course)', group: 'Registration', url: '/Registration/PreAdvising.aspx?mmi=40545a1642555b514e63' },
    { title: 'Course Withdraw Request', group: 'Registration', url: '/Registration/CourseWithdrawRequestStudent.aspx?mmi=40545a1642555b514e63' },
    { title: 'Course Open Request', group: 'Registration', url: '/Registration/CourseOpenRequestStudent.aspx?mmi=40545a1642555b514e63' },
    { title: 'Credit Limit Increase', group: 'Registration', url: '/Registration/CreditLimitIncreaseRequest.aspx?mmi=40545a1642555b514e63' },
    { title: 'Course Evaluation', group: 'Registration', url: '/Employee/EvaluationForm.aspx?mmi=40545a1642555b514e63' },
    { title: 'Student Bill & Payment', group: 'Finance', url: '/Bill/StudentGeneralBillV2.aspx?mmi=40575a1742565b504e63' },
    { title: 'Messaging with Advisor', group: 'Services', url: '/Communication/SupportTicket.aspx' },
    { title: 'COE Transcript & Certificates', group: 'Services', url: '/COE/StudentApplicationStatus.aspx?mmi=40505d1642515c514e63' },
    { title: 'Transport Registration', group: 'Services', url: '/Student/TransportRegistration.aspx?mmi=40515a1e42505b594e63' },
    { title: 'GYM Registration', group: 'Services', url: '/Student/GymRegistration.aspx?mmi=40535917425258504e63' },
    { title: 'Trusted Devices', group: 'Account', url: '/Security/LoggedInUserTrustedDevice.aspx?mmi=41485d2c6c554d494e63' },
    { title: 'Change Password', group: 'Account', url: '/Admin/PasswordChangeByUser.aspx?mmi=42546d1f61444d494e63' }
  ];

  const state = {
    home: null,
    academics: null,
    academicsRequested: false,
    routineFilter: 'ALL',
    noticeTab: 'faculty'
  };

  const VIEW_TITLES = {
    dashboard: 'Dashboard',
    academics: 'Academics',
    registration: 'Registration',
    finance: 'Finance',
    services: 'Campus & Services',
    account: 'Account & Security'
  };

  const setText = (id, val, fallback = '—') => {
    const el = document.getElementById(id);
    if (el) el.textContent = val && String(val).trim() ? String(val).trim() : fallback;
  };

  const postToHost = (msg) => {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage(msg, '*');
    }
  };

  // Theme management
  const applyTheme = (theme) => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('ucam_modern_theme', theme);
    document.querySelectorAll('[data-theme-set]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-theme-set') === theme);
    });
  };
  applyTheme(localStorage.getItem('ucam_modern_theme') || 'dark');

  document.querySelectorAll('[data-theme-set]').forEach((btn) => {
    btn.addEventListener('click', () => applyTheme(btn.getAttribute('data-theme-set')));
  });

  // Privacy mask
  const privacyBtn = document.getElementById('btnPrivacy');
  const setPrivacy = (on) => {
    document.body.classList.toggle('privacy-on', on);
    privacyBtn.classList.toggle('active', on);
    localStorage.setItem('ucam_modern_privacy', String(on));
  };
  setPrivacy(localStorage.getItem('ucam_modern_privacy') === 'true');
  privacyBtn.addEventListener('click', () => setPrivacy(!document.body.classList.contains('privacy-on')));

  // View switching
  const switchView = (viewName) => {
    document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
    document.getElementById(`view-${viewName}`)?.classList.add('active');
    document.querySelectorAll('[data-view]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-view') === viewName);
    });
    setText('pageTitle', VIEW_TITLES[viewName] || 'Dashboard');

    if (viewName === 'academics' && !state.academicsRequested) {
      requestAcademics();
    }
  };

  document.querySelectorAll('[data-view]').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.getAttribute('data-view')));
  });

  // External UCAM navigation links
  document.addEventListener('click', (e) => {
    const target = e.target.closest('[data-nav]');
    if (!target) return;
    const url = target.getAttribute('data-nav');
    if (url) postToHost({ type: 'NAVIGATE', url });
  });

  document.getElementById('btnClassicSidebar').addEventListener('click', () => postToHost({ type: 'TOGGLE_CLASSIC' }));
  document.getElementById('btnLogout').addEventListener('click', () => postToHost({ type: 'LOGOUT' }));

  // Render Routine
  const renderRoutine = () => {
    const wrap = document.getElementById('routineContainer');
    wrap.textContent = '';
    const list = state.home?.routine || [];
    if (!list.length) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = 'No class routine entries detected on Home page.';
      wrap.appendChild(empty);
      return;
    }

    const todayName = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][new Date().getDay()];
    const filtered = state.routineFilter === 'TODAY'
      ? list.filter((r) => r.day.toLowerCase() === todayName.toLowerCase())
      : list;

    if (!filtered.length) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = `No classes scheduled for ${todayName}.`;
      wrap.appendChild(empty);
      return;
    }

    let lastDay = '';
    filtered.forEach((item) => {
      if (item.day !== lastDay) {
        lastDay = item.day;
        const h = document.createElement('div');
        h.className = 'routine-day';
        h.textContent = item.day;
        wrap.appendChild(h);
      }
      const row = document.createElement('div');
      row.className = 'routine-row';
      const c = document.createElement('div');
      c.className = 'routine-course';
      c.textContent = item.course;
      const t = document.createElement('div');
      t.className = 'routine-time';
      t.textContent = item.time;
      row.append(c, t);
      wrap.appendChild(row);
    });
  };

  document.querySelectorAll('#routineFilter .chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      state.routineFilter = chip.getAttribute('data-day');
      document.querySelectorAll('#routineFilter .chip').forEach((c) => c.classList.toggle('active', c === chip));
      renderRoutine();
    });
  });

  // Render Attendance
  const renderAttendance = () => {
    const wrap = document.getElementById('attendanceContainer');
    wrap.textContent = '';
    const list = state.home?.attendance || [];
    if (!list.length) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = 'Attendance chart data not yet available.';
      wrap.appendChild(empty);
      return;
    }

    list.forEach((a) => {
      const conducted = a.present + a.absent;
      const total = conducted + a.remaining || 1;
      const pct = conducted > 0 ? Math.round((a.present / conducted) * 100) : 100;

      const item = document.createElement('div');
      item.className = 'att-item';

      const top = document.createElement('div');
      top.className = 'att-top';
      const nameSpan = document.createElement('span');
      nameSpan.textContent = a.course;
      const pctSpan = document.createElement('span');
      pctSpan.textContent = `${pct}%`;
      top.append(nameSpan, pctSpan);

      const bar = document.createElement('div');
      bar.className = 'att-bar';
      const pSeg = document.createElement('div');
      pSeg.className = 'att-present';
      pSeg.style.width = `${(a.present / total) * 100}%`;
      const abSeg = document.createElement('div');
      abSeg.className = 'att-absent';
      abSeg.style.width = `${(a.absent / total) * 100}%`;
      bar.append(pSeg, abSeg);

      const meta = document.createElement('div');
      meta.className = 'att-meta';
      const left = document.createElement('span');
      left.textContent = `Present: ${a.present} · Absent: ${a.absent}`;
      const right = document.createElement('span');
      right.textContent = `Remaining: ${a.remaining}`;
      meta.append(left, right);

      item.append(top, bar, meta);
      wrap.appendChild(item);
    });
  };

  // Render Notices
  const renderNotices = () => {
    const wrap = document.getElementById('noticeList');
    wrap.textContent = '';
    const items = state.home?.notices?.[state.noticeTab] || [];
    if (!items.length) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = `No ${state.noticeTab} notices right now.`;
      wrap.appendChild(empty);
      return;
    }
    items.forEach((txt) => {
      const row = document.createElement('div');
      row.className = 'routine-row';
      row.textContent = txt;
      wrap.appendChild(row);
    });
  };

  document.querySelectorAll('#noticeTabs .chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      state.noticeTab = chip.getAttribute('data-notice-tab');
      document.querySelectorAll('#noticeTabs .chip').forEach((c) => c.classList.toggle('active', c === chip));
      renderNotices();
    });
  });

  // Render Home Data
  const renderHome = (d) => {
    state.home = d;
    setText('pillCurrentTerm', d.currentTerm || 'Active Trimester');
    setText('statCgpa', d.cgpa, '0.00');
    setText('statCredits', d.completedCredit, '0');

    const numBal = parseFloat(String(d.balance).replace(/,/g, ''));
    const balFormatted = isNaN(numBal) ? `${d.balance} Tk` : `${numBal.toLocaleString()} Tk`;
    setText('statBalance', balFormatted);
    setText('finBalance', balFormatted);
    const balNote = !isNaN(numBal) && numBal < 0 ? 'Advance payment balance' : (!isNaN(numBal) && numBal > 0 ? 'Amount payable' : 'No dues');
    setText('statBalanceNote', balNote);
    setText('finBalanceStatus', balNote);

    const annCard = document.getElementById('announcementCard');
    if (d.announcement) {
      annCard.hidden = false;
      setText('announcementText', d.announcement);
    } else {
      annCard.hidden = true;
    }

    setText('advName', d.advisor?.name);
    setText('advInitial', d.advisor?.initial);
    setText('advRoom', d.advisor?.room);
    setText('advEmail', d.advisor?.email);
    setText('advPhone', d.advisor?.phone);

    setText('profName', d.profile?.name || 'UIU Student');
    setText('profId', `Student ID: ${d.studentId || '—'}`);
    setText('profDob', d.profile?.dob);
    setText('profPhone', d.profile?.phone);
    setText('profFather', d.profile?.father);
    setText('profMother', d.profile?.mother);

    const img = document.getElementById('profilePhoto');
    const fb = document.getElementById('profileFallback');
    if (d.profile?.photo) {
      img.src = d.profile.photo;
      img.onload = () => { img.style.display = 'block'; fb.style.display = 'none'; };
      img.onerror = () => { img.style.display = 'none'; fb.style.display = 'block'; };
    }

    renderRoutine();
    renderAttendance();
    renderNotices();
  };

  // Academics Sync
  const syncBtn = document.getElementById('btnSyncAcademics');
  const requestAcademics = () => {
    state.academicsRequested = true;
    syncBtn.textContent = 'Syncing…';
    syncBtn.disabled = true;
    postToHost({ type: 'REQUEST_ACADEMICS' });
  };
  syncBtn.addEventListener('click', requestAcademics);

  const renderTable = (containerId, headers, rows, emptyMsg) => {
    const wrap = document.getElementById(containerId);
    wrap.textContent = '';
    if (!rows.length) {
      const e = document.createElement('div');
      e.className = 'empty-state';
      e.textContent = emptyMsg;
      wrap.appendChild(e);
      return;
    }
    const tbl = document.createElement('table');
    tbl.className = 'm3-table';
    const thead = document.createElement('thead');
    const hr = document.createElement('tr');
    headers.forEach((h) => {
      const th = document.createElement('th');
      th.textContent = h;
      hr.appendChild(th);
    });
    thead.appendChild(hr);

    const tbody = document.createElement('tbody');
    rows.forEach((cols) => {
      const tr = document.createElement('tr');
      cols.forEach((val) => {
        const td = document.createElement('td');
        td.textContent = val || '—';
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    tbl.append(thead, tbody);
    wrap.appendChild(tbl);
  };

  const renderAcademics = (d) => {
    state.academics = d;
    syncBtn.textContent = 'Refresh Sync';
    syncBtn.disabled = false;

    const s = d.summary || {};
    if (s.name) setText('profName', s.name);
    if (s.cgpa) setText('statCgpa', s.cgpa);
    if (s.completedCr) setText('statCredits', s.completedCr);
    setText('statProgramMeta', s.program ? `${s.program} · Batch ${s.batch || ''}` : 'Active record');
    setText('acadProgram', s.program);
    setText('acadBatch', s.batch ? `Batch ${s.batch}` : 'Batch —');
    setText('acadDegreeReq', s.degreeReq);
    setText('acadAttempted', s.attemptedCr);
    setText('acadStatus', `Status: ${s.activeStatus || '—'}`);
    setText('acadWaived', s.waivedCr || '0');
    setText('acadProbation', `Probation: ${s.probation || 'None'}`);

    const courseRows = (d.courses || []).map((c) => [c.semester, c.code, c.name, c.credit, c.grade, c.status]);
    renderTable(
      'registeredCoursesWrap',
      ['Trimester', 'Code', 'Course Title', 'Credit', 'Grade', 'Status'],
      courseRows,
      'No registered courses found in StudentCourseHistory.'
    );

    const resHeaders = d.results?.[0]?.headers || ['Trimester', 'Credit', 'GPA', 'CGPA'];
    const resRows = (d.results || []).map((r) => r.cols);
    renderTable('resultHistoryWrap', resHeaders, resRows, 'No trimester GPA rows published yet.');
  };

  // Quick Search Modal (Ctrl+K / /)
  const modal = document.getElementById('searchModal');
  const searchInput = document.getElementById('searchInput');
  const searchResults = document.getElementById('searchResults');

  const renderSearch = (q) => {
    searchResults.textContent = '';
    const query = q.trim().toLowerCase();
    const hits = SEARCH_INDEX.filter((item) =>
      item.title.toLowerCase().includes(query) || item.group.toLowerCase().includes(query)
    );
    hits.forEach((hit) => {
      const btn = document.createElement('button');
      btn.className = 'search-hit';
      const title = document.createElement('strong');
      title.textContent = hit.title;
      const grp = document.createElement('span');
      grp.textContent = hit.group;
      btn.append(title, grp);
      btn.addEventListener('click', () => {
        closeSearch();
        if (hit.view) switchView(hit.view);
        else if (hit.url) postToHost({ type: 'NAVIGATE', url: hit.url });
      });
      searchResults.appendChild(btn);
    });
  };

  const openSearch = () => {
    modal.hidden = false;
    searchInput.value = '';
    renderSearch('');
    searchInput.focus();
  };
  const closeSearch = () => { modal.hidden = true; };

  document.getElementById('btnOpenSearch').addEventListener('click', openSearch);
  document.getElementById('btnCloseSearch').addEventListener('click', closeSearch);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeSearch(); });
  searchInput.addEventListener('input', () => renderSearch(searchInput.value));

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openSearch();
    } else if (e.key === 'Escape' && !modal.hidden) {
      closeSearch();
    }
  });

  // Receive Live Messages from content.js
  window.addEventListener('message', (event) => {
    const msg = event.data || {};
    if (msg.type === 'UCAM_HOME_DATA' && msg.payload) {
      renderHome(msg.payload);
    } else if (msg.type === 'UCAM_ACADEMICS_DATA' && msg.payload) {
      renderAcademics(msg.payload);
    } else if (msg.type === 'UCAM_ACADEMICS_ERROR') {
      syncBtn.textContent = 'Retry Sync';
      syncBtn.disabled = false;
    }
  });
})();