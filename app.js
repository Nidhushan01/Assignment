'use strict';

/* ============================================================
   Teams — FIFA World Cup 2026 (32 nations)
   ============================================================ */
const TEAMS = [
  { name: 'Argentina',    flag: '🇦🇷' },
  { name: 'Australia',    flag: '🇦🇺' },
  { name: 'Belgium',      flag: '🇧🇪' },
  { name: 'Brazil',       flag: '🇧🇷' },
  { name: 'Cameroon',     flag: '🇨🇲' },
  { name: 'Canada',       flag: '🇨🇦' },
  { name: 'Colombia',     flag: '🇨🇴' },
  { name: 'Costa Rica',   flag: '🇨🇷' },
  { name: 'Croatia',      flag: '🇭🇷' },
  { name: 'Denmark',      flag: '🇩🇰' },
  { name: 'Ecuador',      flag: '🇪🇨' },
  { name: 'England',      flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿' },
  { name: 'France',       flag: '🇫🇷' },
  { name: 'Germany',      flag: '🇩🇪' },
  { name: 'Ghana',        flag: '🇬🇭' },
  { name: 'Iran',         flag: '🇮🇷' },
  { name: 'Italy',        flag: '🇮🇹' },
  { name: 'Ivory Coast',  flag: '🇨🇮' },
  { name: 'Japan',        flag: '🇯🇵' },
  { name: 'Mexico',       flag: '🇲🇽' },
  { name: 'Morocco',      flag: '🇲🇦' },
  { name: 'Netherlands',  flag: '🇳🇱' },
  { name: 'Nigeria',      flag: '🇳🇬' },
  { name: 'Poland',       flag: '🇵🇱' },
  { name: 'Portugal',     flag: '🇵🇹' },
  { name: 'Qatar',        flag: '🇶🇦' },
  { name: 'Saudi Arabia', flag: '🇸🇦' },
  { name: 'Senegal',      flag: '🇸🇳' },
  { name: 'Serbia',       flag: '🇷🇸' },
  { name: 'South Korea',  flag: '🇰🇷' },
  { name: 'Spain',        flag: '🇪🇸' },
  { name: 'Switzerland',  flag: '🇨🇭' },
  { name: 'United States',flag: '🇺🇸' },
  { name: 'Uruguay',      flag: '🇺🇾' },
];

/* ============================================================
   Constants
   ============================================================ */
const API_KEY_STORAGE  = 'wcPredictor_openaiKey';
const OPENAI_MODEL     = 'gpt-4o-mini';
const OPENAI_ENDPOINT  = 'https://api.openai.com/v1/chat/completions';

/* ============================================================
   DOM references (resolved once on DOMContentLoaded)
   ============================================================ */
let $;  // populated in init()

/* ============================================================
   Initialise
   ============================================================ */
function init() {
  $ = {
    /* Header */
    apiToggleBtn:   document.getElementById('apiToggleBtn'),
    apiToggleLabel: document.getElementById('apiToggleLabel'),
    apiStatusDot:   document.getElementById('apiStatusDot'),
    apiPanel:       document.getElementById('apiPanel'),
    apiKeyInput:    document.getElementById('apiKeyInput'),
    saveApiBtn:     document.getElementById('saveApiBtn'),
    clearApiBtn:    document.getElementById('clearApiBtn'),

    /* Selectors */
    teamASelect:    document.getElementById('teamASelect'),
    teamBSelect:    document.getElementById('teamBSelect'),
    teamAFlag:      document.getElementById('teamAFlag'),
    teamBFlag:      document.getElementById('teamBFlag'),

    /* Predictor controls */
    predictBtn:     document.getElementById('predictBtn'),
    validationError:document.getElementById('validationError'),
    loadingOverlay: document.getElementById('loadingOverlay'),

    /* Result */
    resultSection:  document.getElementById('resultSection'),
    resultFlagA:    document.getElementById('resultFlagA'),
    resultNameA:    document.getElementById('resultNameA'),
    resultFlagB:    document.getElementById('resultFlagB'),
    resultNameB:    document.getElementById('resultNameB'),
    resultScoreA:   document.getElementById('resultScoreA'),
    resultScoreB:   document.getElementById('resultScoreB'),
    winnerBanner:   document.getElementById('winnerBanner'),
    winnerLabel:    document.getElementById('winnerLabel'),
    confidenceValue:document.getElementById('confidenceValue'),
    confidenceBar:  document.getElementById('confidenceBar'),
    confidenceTrack:document.getElementById('confidenceTrack'),
    factorsList:    document.getElementById('factorsList'),
    analysisText:   document.getElementById('analysisText'),
    predictAgainBtn:document.getElementById('predictAgainBtn'),
  };

  populateTeamSelects();
  restoreApiKey();
  attachListeners();
}

/* ============================================================
   Team Selects
   ============================================================ */
function populateTeamSelects() {
  const sorted = [...TEAMS].sort((a, b) => a.name.localeCompare(b.name));
  const optionsHtml = sorted
    .map(t => `<option value="${escHtml(t.name)}">${t.flag} ${escHtml(t.name)}</option>`)
    .join('');
  const base = `<option value="">Choose a team…</option>${optionsHtml}`;
  $.teamASelect.innerHTML = base;
  $.teamBSelect.innerHTML = base;
}

function getTeam(name) {
  return TEAMS.find(t => t.name === name) || null;
}

/* ============================================================
   API Key management
   ============================================================ */
function restoreApiKey() {
  const saved = sessionStorage.getItem(API_KEY_STORAGE);
  if (saved) {
    $.apiKeyInput.value = saved;
    setApiKeyStatus(true);
  }
}

function saveApiKey() {
  const key = $.apiKeyInput.value.trim();
  if (!key) {
    showError('Please paste a valid Gemini API key before saving.');
    return;
  }
  sessionStorage.setItem(API_KEY_STORAGE, key);
  setApiKeyStatus(true);
  closeApiPanel();
}

function clearApiKey() {
  sessionStorage.removeItem(API_KEY_STORAGE);
  $.apiKeyInput.value = '';
  setApiKeyStatus(false);
}

function setApiKeyStatus(active) {
  $.apiStatusDot.classList.toggle('connected', active);
  $.apiToggleLabel.textContent = active ? 'API Key ✓' : 'Set API Key';
}

function toggleApiPanel() {
  const isOpen = $.apiPanel.classList.toggle('open');
  $.apiPanel.setAttribute('aria-hidden', String(!isOpen));
  $.apiToggleBtn.setAttribute('aria-expanded', String(isOpen));
  if (isOpen) $.apiKeyInput.focus();
}

function closeApiPanel() {
  $.apiPanel.classList.remove('open');
  $.apiPanel.setAttribute('aria-hidden', 'true');
  $.apiToggleBtn.setAttribute('aria-expanded', 'false');
}

/* ============================================================
   Event listeners
   ============================================================ */
function attachListeners() {
  $.apiToggleBtn.addEventListener('click', toggleApiPanel);
  $.saveApiBtn.addEventListener('click', saveApiKey);
  $.clearApiBtn.addEventListener('click', clearApiKey);
  $.apiKeyInput.addEventListener('keydown', e => { if (e.key === 'Enter') saveApiKey(); });

  $.teamASelect.addEventListener('change', () => syncFlag($.teamASelect, $.teamAFlag));
  $.teamBSelect.addEventListener('change', () => syncFlag($.teamBSelect, $.teamBFlag));

  $.predictBtn.addEventListener('click', handlePredict);
  $.predictAgainBtn.addEventListener('click', resetUI);
}

function syncFlag(selectEl, flagEl) {
  const team = getTeam(selectEl.value);
  flagEl.textContent = team ? team.flag : '🌍';
  if (team) {
    flagEl.style.transform = 'scale(1.35)';
    setTimeout(() => { flagEl.style.transform = 'scale(1)'; }, 350);
  }
}

/* ============================================================
   Validation
   ============================================================ */
function validate() {
  clearError();
  const apiKey = sessionStorage.getItem(API_KEY_STORAGE);
  const nameA  = $.teamASelect.value;
  const nameB  = $.teamBSelect.value;

  if (!apiKey) {
    showError('⚠️ Please set your Gemini API key first.');
    if (!$.apiPanel.classList.contains('open')) toggleApiPanel();
    return null;
  }
  if (!nameA || !nameB) {
    showError('Please select both teams to continue.');
    return null;
  }
  if (nameA === nameB) {
    showError('Please select two different teams.');
    return null;
  }
  return { teamA: getTeam(nameA), teamB: getTeam(nameB), apiKey };
}

/* ============================================================
   Prediction flow
   ============================================================ */
async function handlePredict() {
  const validated = validate();
  if (!validated) return;

  const { teamA, teamB, apiKey } = validated;

  setLoadingState(true);

  try {
    const prediction = await callGemini(teamA, teamB, apiKey);
    setLoadingState(false);
    renderResult(prediction, teamA, teamB);
  } catch (err) {
    setLoadingState(false);
    showError(`❌ ${err.message}`);
  }
}

/* ============================================================
   Gemini API
   ============================================================ */
async function callGemini(teamA, teamB, apiKey) {
  const { system, user } = buildPrompt(teamA, teamB);

  const requestBody = {
    model: OPENAI_MODEL,
    messages: [
      { role: 'system', content: system },
      { role: 'user',   content: user   },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.75,
    max_tokens: 600,
  };

  let response;
  try {
    response = await fetch(OPENAI_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify(requestBody),
    });
  } catch {
    throw new Error('Network error — please check your internet connection and try again.');
  }

  if (!response.ok) {
    let errorMsg = `API error (HTTP ${response.status})`;
    try {
      const errBody = await response.json();
      if (errBody?.error?.message) errorMsg = errBody.error.message;
    } catch { /* swallow parse error */ }
    throw new Error(errorMsg);
  }

  const data = await response.json();
  const rawText = data?.choices?.[0]?.message?.content;

  if (!rawText) {
    throw new Error('Empty response from OpenAI. Please try again.');
  }

  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('The AI returned an unexpected format. Please try again.');
  }

  return sanitiseResponse(parsed, teamA, teamB);
}

function buildPrompt(teamA, teamB) {
  const system = `You are an expert football analyst specializing in FIFA World Cup statistics, \
team form, and tactical analysis. You always respond with valid JSON only — no markdown, \
no code fences, no extra text.`;

  const user = `Predict the outcome of a FIFA World Cup 2026 group stage match between \
${teamA.name} and ${teamB.name}.

Base your analysis on:
- Historical head-to-head records between the two nations
- Current squad quality, key players, and star performers
- Recent international form (last 12 months)
- Tactical setups and playing styles
- Tournament pedigree and World Cup experience
- The fact that this is hosted in North America (USA, Canada, Mexico)

Respond with a JSON object matching this exact schema:
{
  "teamA": { "name": "${teamA.name}", "score": <integer 0-5> },
  "teamB": { "name": "${teamB.name}", "score": <integer 0-5> },
  "winner": "<teamA|teamB|draw>",
  "confidence": <integer 50-95>,
  "explanation": "<2-3 sentences covering form, head-to-head history, key players, and tactical matchup>",
  "keyFactors": ["<concise factor 1>", "<concise factor 2>", "<concise factor 3>"]
}`;

  return { system, user };
}

function sanitiseResponse(data, teamA, teamB) {
  // Ensure teamA / teamB objects
  if (!data.teamA || typeof data.teamA.score !== 'number') {
    data.teamA = { name: teamA.name, score: 1 };
  }
  if (!data.teamB || typeof data.teamB.score !== 'number') {
    data.teamB = { name: teamB.name, score: 0 };
  }

  // Clamp scores to 0-5
  data.teamA.score = Math.max(0, Math.min(5, Math.round(data.teamA.score)));
  data.teamB.score = Math.max(0, Math.min(5, Math.round(data.teamB.score)));

  // Derive winner if missing/invalid
  const validWinners = ['teamA', 'teamB', 'draw'];
  if (!validWinners.includes(data.winner)) {
    if (data.teamA.score > data.teamB.score)      data.winner = 'teamA';
    else if (data.teamB.score > data.teamA.score) data.winner = 'teamB';
    else                                           data.winner = 'draw';
  }

  // Clamp confidence
  if (typeof data.confidence !== 'number' || isNaN(data.confidence)) {
    data.confidence = 65;
  }
  data.confidence = Math.max(50, Math.min(95, Math.round(data.confidence)));

  // Fallbacks for text fields
  if (!data.explanation || typeof data.explanation !== 'string') {
    data.explanation = 'Prediction based on historical performance and current squad quality.';
  }
  if (!Array.isArray(data.keyFactors) || data.keyFactors.length === 0) {
    data.keyFactors = [
      'Historical head-to-head record',
      'Current squad quality and key players',
      'Recent international form',
    ];
  }
  // Keep at most 4 factors
  data.keyFactors = data.keyFactors.slice(0, 4);

  return data;
}

/* ============================================================
   Loading state
   ============================================================ */
function setLoadingState(loading) {
  $.predictBtn.disabled = loading;
  $.loadingOverlay.setAttribute('aria-hidden', String(!loading));
  if (loading) {
    $.resultSection.hidden = true;
    $.resultSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

/* ============================================================
   Render result
   ============================================================ */
function renderResult(data, teamA, teamB) {
  // Flags + names
  $.resultFlagA.textContent = teamA.flag;
  $.resultNameA.textContent = teamA.name;
  $.resultFlagB.textContent = teamB.flag;
  $.resultNameB.textContent = teamB.name;

  // Scores — force repaint to re-trigger animation
  $.resultScoreA.style.animation = 'none';
  $.resultScoreB.style.animation = 'none';
  void $.resultScoreA.offsetWidth; // reflow
  void $.resultScoreB.offsetWidth;
  $.resultScoreA.style.animation = '';
  $.resultScoreB.style.animation = '';
  $.resultScoreA.textContent = data.teamA.score;
  $.resultScoreB.textContent = data.teamB.score;

  // Winner
  if (data.winner === 'draw') {
    $.winnerLabel.textContent = "It's a Draw!";
    $.winnerBanner.style.cssText = `
      background: linear-gradient(135deg, rgba(79,172,254,0.13), rgba(0,242,254,0.08));
      border-color: rgba(79,172,254,0.28);
    `;
    $.winnerLabel.style.color = 'var(--c-primary)';
  } else {
    const winner = data.winner === 'teamA' ? teamA : teamB;
    $.winnerLabel.textContent = `${winner.flag} ${winner.name} Wins!`;
    $.winnerBanner.style.cssText = '';
    $.winnerLabel.style.color = '';
  }

  // Confidence bar (reset first so animation re-fires)
  $.confidenceBar.style.transition = 'none';
  $.confidenceBar.style.width = '0';
  $.confidenceTrack.setAttribute('aria-valuenow', data.confidence);
  $.confidenceValue.textContent = `${data.confidence}%`;

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      $.confidenceBar.style.transition = '';
      $.confidenceBar.style.width = `${data.confidence}%`;
    });
  });

  // Key factors
  $.factorsList.innerHTML = data.keyFactors
    .map(f => `<li>${escHtml(f)}</li>`)
    .join('');

  // Analysis
  $.analysisText.textContent = data.explanation;

  // Show result
  $.resultSection.hidden = false;
  $.resultSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ============================================================
   Reset UI
   ============================================================ */
function resetUI() {
  $.resultSection.hidden = true;
  $.confidenceBar.style.width = '0';
  clearError();
  const card = document.querySelector('.predictor-card');
  if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

/* ============================================================
   Error helpers
   ============================================================ */
function showError(msg) {
  $.validationError.textContent = msg;
}

function clearError() {
  $.validationError.textContent = '';
}

/* ============================================================
   Utility
   ============================================================ */
function escHtml(str) {
  const div = document.createElement('div');
  div.textContent = String(str);
  return div.innerHTML;
}

/* ============================================================
   Boot
   ============================================================ */
document.addEventListener('DOMContentLoaded', init);
