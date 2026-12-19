/*!
 * UCAM Modern — Unofficial Material 3 UI for UIU Portal
 * Author: Ayon Sharker @ayonsarker-git
 * Repository: https://github.com/ayonsarker-git/UIU_ucam_modern_extension.git
 * Copyright (c) 2026 Ayon Sharker. Licensed under the MIT License.
 */
(() => {
  if (window.__ucamModernLoaded) return;
  window.__ucamModernLoaded = true;

  const isHomePage = /StudentHome\.aspx/i.test(location.pathname);
  const STORAGE_KEY = 'ucam_modern_enabled';
  const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();

  // Floating Classic / Modern Toggle Button
  const toggleBtn = document.createElement('button');
  toggleBtn.id = 'ucam-modern-fab';
  Object.assign(toggleBtn.style, {
    position: 'fixed',
    bottom: '18px',
    right: '18px',
    zIndex: '2147483647',
    padding: '10px 16px',
    borderRadius: '999px',
    border: '1px solid rgba(255,255,255,0.18)',
    background: '#D96000',
    color: '#FFFFFF',
    fontFamily: 'Roboto, "Segoe UI", system-ui, sans-serif',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
    boxShadow: '0 6px 20px rgba(0,0,0,0.32)'
  });

  // On sub-pages (Pre-Advising, Billing, etc.) show quick return button only
  if (!isHomePage) {
    toggleBtn.textContent = '← Modern Dashboard';
    toggleBtn.addEventListener('click', () => {
      location.href = '/Security/StudentHome.aspx';
    });
    document.body.appendChild(toggleBtn);
    return;
  }

  // Helper: Find a card/panel container by its heading badge text
  const findSectionByTitle = (titleRegex) => {
    const candidates = [...document.querySelectorAll('span, div, label, h1, h2, h3, h4, th')];
    for (const el of candidates) {
      if (el.children.length > 2) continue;
      const txt = clean(el.textContent);
      if (txt.length < 40 && titleRegex.test(txt)) {
        let box = el.parentElement;
        for (let i = 0; i < 4 && box; i++) {
          if (box.textContent.length > txt.length + 10 && box.offsetHeight < 900) {
            return box;
          }
          box = box.parentElement;
        }
      }
    }
    return null;
  };

  // Helper: Extract value next to a label inside a container
  const extractFieldValue = (root, labelRegex) => {
    if (!root) return '';
    const cells = [...root.querySelectorAll('td, th, div, span, label, p')];
    for (const el of cells) {
      if (el.children.length > 2) continue;
      const txt = clean(el.textContent);
      if (txt.length < 35 && labelRegex.test(txt)) {
        if (el.tagName === 'TD' || el.tagName === 'TH') {
          const next = el.nextElementSibling;
          if (next) return clean(next.textContent);
        }
        const nextEl = el.nextElementSibling;
        if (nextEl) {
          const val = clean(nextEl.value || nextEl.textContent);
          if (val) return val;
        }
        const parentNext = el.parentElement?.nextElementSibling;
        if (parentNext) {
          const val = clean(parentNext.textContent);
          if (val && val.length < 120) return val;
        }
      }
    }
    return '';
  };

  // Scrape Highcharts Attendance bars directly from .highcharts-container
  const scrapeAttendance = () => {
    const map = new Map();

    // Method 1: Highcharts accessibility aria-labels anywhere in .highcharts-container
    const labeledNodes = document.querySelectorAll('.highcharts-container [aria-label]');
    labeledNodes.forEach((el) => {
      const label = clean(el.getAttribute('aria-label'));
      // Matches: "1. CSE 2213 (H), 13. Present."
      const m = label.match(/^(?:\d+\.\s*)?([^,]+),\s*(\d+(?:\.\d+)?)\.\s*(Present|Absent|Remaining)\.?$/i);
      if (m) {
        const course = clean(m[1]);
        const val = Math.round(parseFloat(m[2])) || 0;
        const type = m[3].toLowerCase();
        if (!map.has(course)) {
          map.set(course, { course, present: 0, absent: 0, remaining: 0 });
        }
        map.get(course)[type] = val;
      }
    });

    // Method 2: Highcharts HTML data table fallback
    if (map.size === 0) {
      const tbl = document.querySelector('#highcharts-data-table-0, .highcharts-data-table table');
      if (tbl) {
        const headers = [...tbl.querySelectorAll('thead th')].map((th) => clean(th.textContent).toLowerCase());
        tbl.querySelectorAll('tbody tr').forEach((tr) => {
          const cells = [...tr.querySelectorAll('th, td')].map((c) => clean(c.textContent));
          if (cells.length >= 2) {
            const row = { course: cells[0], present: 0, absent: 0, remaining: 0 };
            headers.forEach((h, idx) => {
              const num = parseInt(cells[idx], 10) || 0;
              if (h.includes('present')) row.present = num;
              if (h.includes('absent')) row.absent = num;
              if (h.includes('remain')) row.remaining = num;
            });
            map.set(row.course, row);
          }
        });
      }
    }

    return [...map.values()];
  };

  // Scrape Class Routine table from StudentHome.aspx
  const scrapeRoutine = () => {
    const daysRegex = /^(Saturday|Sunday|Monday|Tuesday|Wednesday|Thursday|Friday)$/i;
    const section = findSectionByTitle(/^Class Routine$/i) || document;
    const items = [];
    let currentDay = '';

    const rows = section.querySelectorAll('tr');
    rows.forEach((tr) => {
      const cells = [...tr.querySelectorAll('th, td')].map((c) => clean(c.textContent)).filter(Boolean);
      if (cells.length === 1 && daysRegex.test(cells[0])) {
        currentDay = cells[0];
      } else if (cells.length >= 2 && currentDay) {
        items.push({
          day: currentDay,
          course: cells[0],
          time: cells[1],
          room: cells[2] || ''
        });
      }
    });

    // Fallback: div-based routine layout
    if (items.length === 0) {
      const lines = clean(section.innerText).split(/\n+/).map(clean).filter(Boolean);
      lines.forEach((line) => {
        if (daysRegex.test(line)) currentDay = line;
        else if (currentDay && /\d{1,2}:\d{2}\s*(AM|PM)/i.test(line)) {
          const timeMatch = line.match(/\d{1,2}:\d{2}\s*(?:AM|PM)\s*-\s*\d{1,2}:\d{2}\s*(?:AM|PM)/i);
          const time = timeMatch ? timeMatch[0] : '';
          const course = clean(line.replace(time, ''));
          if (course) items.push({ day: currentDay, course, time, room: '' });
        }
      });
    }

    return items;
  };

  // Scrape dynamic module links directly from the live DOM (preserves live mmi tokens)
  const scrapeLiveLinks = () => {
    const links = {};
    document.querySelectorAll('a[href]').forEach((a) => {
      const text = clean(a.textContent);
      const href = a.getAttribute('href') || '';
      if (text && href && !href.startsWith('#') && !href.startsWith('javascript')) {
        try {
          links[text.toLowerCase()] = new URL(href, location.href).href;
        } catch (_) {}
      }
    });
    return links;
  };

  // Scrape Home Dashboard Data
  const scrapeHomeData = () => {
    const studentId = clean(document.querySelector('[id*="lbtnUserName"]')?.textContent);
    const currentTerm = clean(document.querySelector('#ctl00_lblCurrent')?.textContent);
    const regTerm = clean(document.querySelector('#ctl00_lblRegistration')?.textContent);

    // Top stat banners
    const bodyText = document.body.innerText || '';
    const cgpaMatch = bodyText.match(/Transcript\s*CGPA\s*:\s*([0-9.]+)/i);
    const creditMatch = bodyText.match(/Completed\s*Credit\s*:\s*([0-9.]+)/i);
    const balanceMatch = bodyText.match(/Current\s*Balance\s*:\s*(-?[0-9,]+(?:\.[0-9]+)?)\s*(?:Tk\.?)?/i);

    const cgpaInput = document.querySelector('[id*="txtCGPA"], [id*="lblCGPA"]');
    const creditInput = document.querySelector('[id*="txtCompleted"], [id*="lblCompleted"]');
    const balInput = document.querySelector('[id*="txtBalance"], [id*="lblBalance"], [id*="lblCurrentBalance"]');

    const cgpa = clean(cgpaInput?.value || cgpaInput?.textContent) || (cgpaMatch ? cgpaMatch[1] : '0.00');
    const completedCredit = clean(creditInput?.value || creditInput?.textContent) || (creditMatch ? creditMatch[1] : '0');
    const rawBalance = clean(balInput?.value || balInput?.textContent) || (balanceMatch ? balanceMatch[1] : '0');

    // Announcement
    const annBox = findSectionByTitle(/^Important Announcement$/i);
    let announcement = '';
    if (annBox) {
      announcement = clean(annBox.innerText.replace(/Important Announcement/i, ''));
    }

    // Advisor Information
    const advBox = findSectionByTitle(/^Advisor Information$/i);
    const advisor = {
      name: extractFieldValue(advBox, /^Advisor Name$/i),
      initial: extractFieldValue(advBox, /^Advisor Initial$/i),
      room: extractFieldValue(advBox, /^Room No$/i),
      email: extractFieldValue(advBox, /^Email Address$/i),
      phone: extractFieldValue(advBox, /^Contact Number$/i)
    };

    // Notices
    const facultyEl = document.querySelector('#Faculty');
    const othersEl = document.querySelector('#Others');
    const parseNoticeList = (el) => {
      if (!el) return [];
      const rows = [...el.querySelectorAll('tr, li, p, .alert')].map((n) => clean(n.textContent)).filter((t) => t.length > 5);
      return [...new Set(rows)].slice(0, 15);
    };

    // Profile
    const profileBox = findSectionByTitle(/^Profile$/i);
    const photoEl = profileBox?.querySelector('img') || document.querySelector('[id*="imgPhoto"], [id*="imgStudent"]');
    const profile = {
      studentId,
      name: clean(document.querySelector('[id*="lblStudentName"], [id*="lblName"]')?.textContent) || '',
      photo: photoEl?.src || '',
      dob: extractFieldValue(profileBox, /^DOB$/i),
      phone: extractFieldValue(profileBox, /^Phone$/i),
      mother: extractFieldValue(profileBox, /^Mother's Name$/i),
      father: extractFieldValue(profileBox, /^Father's Name$/i)
    };

    // Online Payment link
    const payAnchor = [...document.querySelectorAll('a, input[type="image"]')].find((el) =>
      /pay|bill|click me/i.test(`${el.textContent} ${el.alt || ''} ${el.id || ''} ${el.getAttribute('href') || ''}`)
    );

    return {
      studentId,
      currentTerm: currentTerm.replace(/^Current\s*[-—:]*\s*/i, ''),
      regTerm: regTerm.replace(/^Registration\s*[-—:]*\s*/i, ''),
      cgpa,
      completedCredit,
      balance: rawBalance,
      announcement,
      advisor,
      notices: {
        faculty: parseNoticeList(facultyEl),
        others: parseNoticeList(othersEl)
      },
      routine: scrapeRoutine(),
      attendance: scrapeAttendance(),
      profile,
      liveLinks: scrapeLiveLinks(),
      hasOnlinePayTrigger: Boolean(payAnchor)
    };
  };

  // Lazy Fetch Academic History using EXACT StudentCourseHistory.aspx selectors
  let cachedAcademics = null;
  const fetchAcademicsData = async () => {
    if (cachedAcademics) return cachedAcademics;
    const url = '/Student/StudentCourseHistory.aspx?mmi=40545a1642555b514e63';
    const res = await fetch(url, { credentials: 'include' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const html = await res.text();
    const doc = new DOMParser().parseFromString(html, 'text/html');

    const getTxt = (sel) => clean(doc.querySelector(sel)?.textContent);

    const summary = {
      name: getTxt('#ctl00_MainContainer_lblStudentName'),
      program: getTxt('#ctl00_MainContainer_lblStudentProgram'),
      batch: getTxt('#ctl00_MainContainer_lblStudentBatch'),
      cgpa: getTxt('#ctl00_MainContainer_lblCGPA'),
      major: getTxt('#ctl00_MainContainer_lblMajor'),
      degreeReq: getTxt('#ctl00_MainContainer_lblDegreeReq'),
      completedCr: getTxt('#ctl00_MainContainer_lblCompletedCr'),
      attemptedCr: getTxt('#ctl00_MainContainer_lblAttemptedCr'),
      waivedCr: getTxt('#ctl00_MainContainer_lblWaivedTransferCr'),
      activeStatus: getTxt('#ctl00_MainContainer_lblActiveStatus'),
      probation: getTxt('#ctl00_MainContainer_lblProbation'),
      photo: doc.querySelector('#ctl00_MainContainer_imgPhoto')?.getAttribute('src') || ''
    };
    if (summary.photo && !summary.photo.startsWith('http') && !summary.photo.startsWith('data:')) {
      try {
        summary.photo = new URL(summary.photo, location.origin + '/Student/').href;
      } catch (_) {}
    }

    // Parse Trimester Result Summary Table (#ctl00_MainContainer_gvResult)
    const results = [];
    const resTable = doc.querySelector('#ctl00_MainContainer_gvResult');
    if (resTable) {
      const headers = [...resTable.querySelectorAll('tr:first-child th')].map((th) => clean(th.textContent));
      [...resTable.querySelectorAll('tr')].slice(1).forEach((tr) => {
        const cols = [...tr.querySelectorAll('td')].map((td) => clean(td.textContent));
        if (cols.length >= 2) results.push({ headers, cols });
      });
    }

    // Parse Registered Courses Table (#ctl00_MainContainer_gvRegisteredCourse)
    const courses = [];
    const courseTable = doc.querySelector('#ctl00_MainContainer_gvRegisteredCourse');
    if (courseTable) {
      [...courseTable.querySelectorAll('tr')].slice(1).forEach((tr) => {
        const semester = clean(tr.querySelector('[id$="_lblSemester"]')?.textContent);
        const code = clean(tr.querySelector('[id$="_lblCourseCode"]')?.textContent);
        const name = clean(tr.querySelector('[id$="_lblCourseName"]')?.textContent);
        const credit = clean(tr.querySelector('[id$="_lblCourseCredit"]')?.textContent);
        const grade = clean(tr.querySelector('[id$="_lblObtainedGrade"]')?.textContent);
        const status = clean(tr.querySelector('[id$="_lblCourseStatus"]')?.textContent);
        if (code || name) {
          courses.push({ semester, code, name, credit, grade, status });
        }
      });
    }

    // Parse Waived Courses Table (#ctl00_MainContainer_gvWaiVeredCourse)
    const waived = [];
    const waivedTable = doc.querySelector('#ctl00_MainContainer_gvWaiVeredCourse');
    if (waivedTable) {
      [...waivedTable.querySelectorAll('tr')].slice(1).forEach((tr) => {
        const cols = [...tr.querySelectorAll('td')].map((td) => clean(td.textContent));
        if (cols.length >= 2) waived.push(cols);
      });
    }

    cachedAcademics = { summary, results, courses, waived };
    return cachedAcademics;
  };

  // Mount full-screen Material 3 iframe
  const frame = document.createElement('iframe');
  frame.src = chrome.runtime.getURL('app/index.html');
  Object.assign(frame.style, {
    position: 'fixed',
    inset: '0',
    width: '100vw',
    height: '100vh',
    border: 'none',
    zIndex: '2147483646',
    background: '#121316'
  });

  let modernOn = localStorage.getItem(STORAGE_KEY) !== 'false';

  const applyMode = () => {
    frame.style.display = modernOn ? 'block' : 'none';
    document.documentElement.style.overflow = modernOn ? 'hidden' : '';
    toggleBtn.textContent = modernOn ? 'Classic UCAM' : 'Modern UI';
  };

  toggleBtn.addEventListener('click', () => {
    modernOn = !modernOn;
    localStorage.setItem(STORAGE_KEY, String(modernOn));
    applyMode();
  });

  const sendHomePayload = () => {
    frame.contentWindow?.postMessage({ type: 'UCAM_HOME_DATA', payload: scrapeHomeData() }, '*');
  };

frame.addEventListener('load', () => {
    sendHomePayload();
    setTimeout(sendHomePayload, 900);
    setTimeout(sendHomePayload, 2200);
  });
  window.addEventListener('message', async (event) => {
    if (event.source !== frame.contentWindow) return;
    const msg = event.data || {};

    if (msg.type === 'TOGGLE_CLASSIC') {
      modernOn = false;
      localStorage.setItem(STORAGE_KEY, 'false');
      applyMode();
    } else if (msg.type === 'NAVIGATE' && msg.url) {
      const target = new URL(msg.url, location.origin).href;
      if (msg.newTab) window.open(target, '_blank', 'noopener');
      else location.href = target;
    } else if (msg.type === 'LOGOUT') {
      const logoutBtn = document.querySelector('#ctl00_lblLogout') ||
        [...document.querySelectorAll('a')].find((a) => /logout|log out/i.test(a.textContent));
      if (logoutBtn) logoutBtn.click();
    } else if (msg.type === 'REQUEST_ACADEMICS') {
      try {
        const data = await fetchAcademicsData();
        frame.contentWindow?.postMessage({ type: 'UCAM_ACADEMICS_DATA', payload: data }, '*');
      } catch (err) {
        frame.contentWindow?.postMessage({ type: 'UCAM_ACADEMICS_ERROR', error: err.message }, '*');
      }
    }
  });

  document.body.appendChild(frame);
  document.body.appendChild(toggleBtn);
  applyMode();
})();