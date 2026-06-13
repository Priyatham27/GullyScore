import React, { useState, useRef } from 'react';
import { ArrowLeft, Plus, ChevronRight } from 'lucide-react';

// ─── Storage ──────────────────────────────────────────────────────────────────
const KEY = 'gullyscore_v5';
function load()  { try { const s = localStorage.getItem(KEY); return s ? JSON.parse(s) : null; } catch { return null; } }
function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch {} }

// ─── Helpers ──────────────────────────────────────────────────────────────────
const overStr = balls => `${Math.floor(balls / 6)}.${balls % 6}`;
const crr     = (r, b) => b > 0 ? ((r / b) * 6).toFixed(1) : '0.0';
const rrr     = (need, balls) => balls > 0 ? ((need / balls) * 6).toFixed(1) : '—';

const isCaptain      = p => p?.role === 'C'  || p?.role === 'C_WK';
const isViceCaptain  = p => p?.role === 'VC' || p?.role === 'VC_WK';
const isWicketKeeper = p => p?.role === 'WK' || p?.role === 'C_WK' || p?.role === 'VC_WK';

function chipCls(b) {
  if (b.type === 'W')  return 'gs-ball-chip ball-wkt';
  if (b.label === '6') return 'gs-ball-chip ball-six';
  if (b.label === '4') return 'gs-ball-chip ball-four';
  if (b.type === 'WD') return 'gs-ball-chip ball-wd';
  if (b.type === 'NB') return 'gs-ball-chip ball-nb';
  if (b.label === '•') return 'gs-ball-chip ball-dot';
  return 'gs-ball-chip ball-run';
}


// Player ability tags
function AbilityTags({ player, size = 'sm' }) {
  if (!player) return null;
  const tags = [];
  if (isCaptain(player))      tags.push({ label: '(C)',  cls: 'abl-C' });
  if (isViceCaptain(player))  tags.push({ label: '(VC)', cls: 'abl-VC' });
  if (isWicketKeeper(player)) tags.push({ label: '(WK)', cls: 'abl-WK' });
  if (player.batting === 'LHB') tags.push({ label: 'LHB', cls: 'abl-LHB' });
  else if (player.batting)    tags.push({ label: 'RHB', cls: 'abl-RHB' });
  if (player.bowling === 'Fast') tags.push({ label: 'Fast⚡', cls: 'abl-Fast' });
  if (player.bowling === 'Spin') tags.push({ label: 'Spin🔄', cls: 'abl-Spin' });
  return (
    <div style={{ display:'flex', gap:4, flexWrap:'wrap' }}>
      {tags.map(t => <span key={t.label} className={`ability-tag ${t.cls}`}>{t.label}</span>)}
    </div>
  );
}

// Get player object from team by name
function getPlayer(team, name) {
  return team?.players?.find(p => p.name === name) || { name };
}

function PickBtn({ label, active, colorCls, onClick }) {
  return (
    <button className={`gs-pick-btn ${active ? colorCls : ''}`} onClick={onClick}>{label}</button>
  );
}

function StepBar({ step, total }) {
  return (
    <div className="gs-steps">
      {Array.from({ length: total }).map((_, i) => (
        <React.Fragment key={i}>
          <div className={`gs-step-dot ${i <= step ? 'done' : ''}`} />
          {i < total - 1 && <div className={`gs-step-line ${i < step ? 'done' : ''}`} />}
        </React.Fragment>
      ))}
    </div>
  );
}

function RuleToggle({ id, label, desc, value, onChange, locked }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '13px 0', borderBottom: '1px solid #f5f5f5' }}>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 700, fontSize: 14, color: locked ? '#999' : '#111' }}>{label}</div>
        <div style={{ fontSize: 12, color: '#888', marginTop: 2 }}>{desc}</div>
      </div>
      <button id={id}
        onClick={() => !locked && onChange(!value)}
        disabled={locked}
        style={{
          width: 46, height: 26, borderRadius: 13, border: 'none',
          background: value ? '#dc2626' : '#e0e0e0',
          position: 'relative', cursor: locked ? 'not-allowed' : 'pointer', flexShrink: 0,
          transition: 'background 0.2s', opacity: locked ? 0.5 : 1,
        }}>
        <div style={{
          position: 'absolute', top: 3, left: value ? 23 : 3,
          width: 20, height: 20, borderRadius: 10, background: '#fff',
          transition: 'left 0.2s', boxShadow: '0 1px 4px rgba(0,0,0,0.25)',
        }} />
      </button>
    </div>
  );
}

function PlayerForm({ draft, setDraft, team, setTeam, label, addPlayer }) {
  const hasC  = team.some(isCaptain);
  const hasVC = team.some(isViceCaptain);
  const hasWK = team.some(isWicketKeeper);

  const currentIsC  = draft.role === 'C'  || draft.role === 'C_WK';
  const currentIsVC = draft.role === 'VC' || draft.role === 'VC_WK';
  const currentIsWK = draft.role === 'WK' || draft.role === 'C_WK' || draft.role === 'VC_WK';

  function toggleC() {
    let nextRole = 'Player';
    if (!currentIsC) {
      nextRole = currentIsWK ? 'C_WK' : 'C';
    } else {
      nextRole = currentIsWK ? 'WK' : 'Player';
    }
    setDraft(d => ({ ...d, role: nextRole }));
  }

  function toggleVC() {
    let nextRole = 'Player';
    if (!currentIsVC) {
      nextRole = currentIsWK ? 'VC_WK' : 'VC';
    } else {
      nextRole = currentIsWK ? 'WK' : 'Player';
    }
    setDraft(d => ({ ...d, role: nextRole }));
  }

  function toggleWK() {
    let nextRole = 'Player';
    if (!currentIsWK) {
      if (currentIsC) nextRole = 'C_WK';
      else if (currentIsVC) nextRole = 'VC_WK';
      else nextRole = 'WK';
      // Wicket keepers do not bowl, so auto-set bowling style to None
      setDraft(d => ({ ...d, role: nextRole, bowling: 'None' }));
    } else {
      if (currentIsC) nextRole = 'C';
      else if (currentIsVC) nextRole = 'VC';
      else nextRole = 'Player';
      setDraft(d => ({ ...d, role: nextRole }));
    }
  }

  return (
    <div className="gs-add-player-card">
      <div className="gs-add-player-title">➕ {label}</div>
      <div className="gs-field" style={{ marginBottom: 10 }}>
        <input className="gs-input" placeholder="Player name"
          value={draft.name} onChange={e => setDraft(d => ({ ...d, name: e.target.value }))}
          onKeyDown={e => e.key === 'Enter' && addPlayer(team, draft, setTeam, setDraft)}
        />
      </div>
      <div style={{ fontSize: 11, color: '#666', fontWeight: 700, marginBottom: 4 }}>ROLE (Selectable in combination)</div>
      <div className="gs-pick-row" style={{ marginBottom: 10 }}>
        {(!hasC || currentIsC) && (
          <PickBtn label="👑 Captain" active={currentIsC} colorCls="active-amber" onClick={toggleC} />
        )}
        {(!hasVC || currentIsVC) && (
          <PickBtn label="⭐ Vice-Captain" active={currentIsVC} colorCls="active-purple" onClick={toggleVC} />
        )}
        {(!hasWK || currentIsWK) && (
          <PickBtn label="🧤 Wicket Keeper" active={currentIsWK} colorCls="active-sky" onClick={toggleWK} />
        )}
        {!currentIsC && !currentIsVC && !currentIsWK && (
          <PickBtn label="Standard Player" active={true} colorCls="active-blue" onClick={() => {}} />
        )}
      </div>
      <div style={{ fontSize: 11, color: '#666', fontWeight: 700, marginBottom: 4 }}>BATTING</div>
      <div className="gs-pick-row" style={{ marginBottom: 10 }}>
        <PickBtn label="RHB" active={draft.batting === 'RHB'} colorCls="active-blue" onClick={() => setDraft(d => ({ ...d, batting: 'RHB' }))} />
        <PickBtn label="LHB" active={draft.batting === 'LHB'} colorCls="active-pink" onClick={() => setDraft(d => ({ ...d, batting: 'LHB' }))} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
        <span style={{ fontSize: 11, color: '#666', fontWeight: 700 }}>BOWLING STYLE</span>
        {currentIsWK && (
          <span style={{ fontSize: 10, color: '#dc2626', fontWeight: 700 }}>🧤 WK does not bowl</span>
        )}
      </div>
      <div className="gs-pick-row" style={{ marginBottom: 12 }}>
        <PickBtn label="None" active={draft.bowling === 'None'} colorCls="active-blue" onClick={() => setDraft(d => ({ ...d, bowling: 'None' }))} />
        <button 
          type="button"
          disabled={currentIsWK}
          className={`gs-pick-btn ${draft.bowling === 'Fast' ? 'active-red' : ''}`}
          style={{ opacity: currentIsWK ? 0.35 : 1, cursor: currentIsWK ? 'not-allowed' : 'pointer' }}
          onClick={() => setDraft(d => ({ ...d, bowling: 'Fast' }))}
        >
          ⚡ Fast
        </button>
        <button 
          type="button"
          disabled={currentIsWK}
          className={`gs-pick-btn ${draft.bowling === 'Spin' ? 'active-green' : ''}`}
          style={{ opacity: currentIsWK ? 0.35 : 1, cursor: currentIsWK ? 'not-allowed' : 'pointer' }}
          onClick={() => setDraft(d => ({ ...d, bowling: 'Spin' }))}
        >
          🔄 Spin
        </button>
      </div>
      <button className="gs-btn-red" style={{ borderRadius: 10 }}
        onClick={() => addPlayer(team, draft, setTeam, setDraft)}>
        <Plus size={15} style={{ marginRight: 5 }} /> Add Player
      </button>
    </div>
  );
}

// ─── Batting Scorecard Table ──────────────────────────────────────────────────
function BattingScorecardTable({ inn, battingTeam }) {
  if (!inn || !inn.battingStats) return null;

  const playersBatted = inn.battedPlayers || [];

  function getSR(runs, balls) {
    if (balls === 0) return '0.0';
    return ((runs / balls) * 100).toFixed(1);
  }

  return (
    <div className="gs-card" style={{ padding: '14px 10px' }}>
      <div className="gs-section" style={{ paddingLeft: 8 }}>Detailed Batting Card</div>
      <div style={{ overflowX: 'auto' }}>
        <table className="gs-scorecard-table">
          <thead>
            <tr>
              <th>Batter</th>
              <th className="gs-scorecard-th-num">R</th>
              <th className="gs-scorecard-th-num">B</th>
              <th className="gs-scorecard-th-num">4s</th>
              <th className="gs-scorecard-th-num">6s</th>
              <th className="gs-scorecard-th-num">SR</th>
            </tr>
          </thead>
          <tbody>
            {playersBatted.map(name => {
              const stat = inn.battingStats[name] || { name, runs: 0, balls: 0, fours: 0, sixes: 0 };
              const playerObj = getPlayer(battingTeam, name);
              const isOut = stat.dismissed;

              return (
                <tr key={name}>
                  <td>
                    <div className="gs-scorecard-name">
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
                        {name}
                        <AbilityTags player={playerObj} />
                      </span>
                      <span className="gs-scorecard-out-status">
                        {isOut ? '🔴 Out' : '🟢 Not Out'}
                      </span>
                    </div>
                  </td>
                  <td className="gs-scorecard-num">{stat.runs}</td>
                  <td className="gs-scorecard-num" style={{ color: '#666', fontWeight: 500 }}>{stat.balls}</td>
                  <td className="gs-scorecard-num" style={{ color: '#555', fontWeight: 500 }}>{stat.fours}</td>
                  <td className="gs-scorecard-num" style={{ color: '#555', fontWeight: 500 }}>{stat.sixes}</td>
                  <td className="gs-scorecard-num" style={{ color: 'var(--red)', fontSize: '12px' }}>
                    {getSR(stat.runs, stat.balls)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Bowler Scorecard Table ──────────────────────────────────────────────────
function BowlerScorecardTable({ inn, bowlingTeam }) {
  if (!inn || !inn.bowlerStats) return null;

  const bowlers = Object.values(inn.bowlerStats);

  function getEcon(runs, balls) {
    if (balls === 0) return '0.0';
    return ((runs / balls) * 6).toFixed(1);
  }

  return (
    <div className="gs-card" style={{ padding: '14px 10px', marginTop: 12 }}>
      <div className="gs-section" style={{ paddingLeft: 8 }}>Detailed Bowling Card</div>
      <div style={{ overflowX: 'auto' }}>
        <table className="gs-scorecard-table">
          <thead>
            <tr>
              <th>Bowler</th>
              <th className="gs-scorecard-th-num">O</th>
              <th className="gs-scorecard-th-num">B</th>
              <th className="gs-scorecard-th-num">M</th>
              <th className="gs-scorecard-th-num">R</th>
              <th className="gs-scorecard-th-num">W</th>
              <th className="gs-scorecard-th-num">Econ</th>
            </tr>
          </thead>
          <tbody>
            {bowlers.map(stat => {
              const playerObj = getPlayer(bowlingTeam, stat.name);
              return (
                <tr key={stat.name}>
                  <td>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap', fontWeight: 700, color: 'var(--text)' }}>
                      {stat.name}
                      <AbilityTags player={playerObj} />
                    </span>
                  </td>
                  <td className="gs-scorecard-num">{overStr(stat.balls)}</td>
                  <td className="gs-scorecard-num" style={{ color: '#666', fontWeight: 500 }}>{stat.balls}</td>
                  <td className="gs-scorecard-num" style={{ color: '#666', fontWeight: 500 }}>{stat.maidens}</td>
                  <td className="gs-scorecard-num" style={{ color: '#666', fontWeight: 500 }}>{stat.runs}</td>
                  <td className="gs-scorecard-num" style={{ color: 'var(--red)', fontWeight: 700 }}>{stat.wickets}</td>
                  <td className="gs-scorecard-num" style={{ color: 'var(--text2)', fontSize: '12px' }}>
                    {getEcon(stat.runs, stat.balls)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Main App ──────────────────────────────────────────────────────────────────
export default function GullyScore() {
  const saved = load();
  const [user,    setUser]    = useState(saved?.user    || null);
  const [matches, setMatches] = useState(saved?.matches || []);
  const [view,    setView]    = useState('home');
  const [match,   setMatch]   = useState(null);
  const [toast,   setToast]   = useState(null);

  function showToast(msg) { setToast(msg); setTimeout(() => setToast(null), 2400); }

  function persistMatches(m) {
    setMatches(m);
    save({ user, matches: m });
  }

  // ════════════════════════════════════════════════════════════════════════════
  //  LOGIN
  // ════════════════════════════════════════════════════════════════════════════
  function LoginScreen() {
    const [name, setName]   = useState('');
    const [phone, setPhone] = useState('');
    function submit() {
      if (!name.trim()) return showToast('Please enter your name');
      if (phone.trim().length < 10) return showToast('Enter a valid 10-digit phone number');
      const u = { name: name.trim(), phone: phone.trim() };
      setUser(u);
      save({ user: u, matches: [] });
      setView('home');
    }
    return (
      <div className="gs-login-page">
        <div className="gs-login-logo">GullyScore 🏏</div>
        <div className="gs-login-tagline">Street Cricket, Scored Right</div>
        <div className="gs-login-cricket">🪙</div>
        <div className="gs-login-title">Welcome, Skipper!</div>
        <div className="gs-login-sub">Enter your details to begin</div>
        <div className="gs-field">
          <label className="gs-label">Your Name</label>
          <input className="gs-input" placeholder="e.g. Rahul Kumar" value={name}
            onChange={e => setName(e.target.value)} maxLength={40} />
        </div>
        <div className="gs-field">
          <label className="gs-label">Phone Number</label>
          <input className="gs-input" placeholder="10-digit number" value={phone} type="tel"
            onChange={e => setPhone(e.target.value.replace(/\D/g,'').slice(0,10))} />
        </div>
        <div style={{ marginTop:'auto', paddingTop:24 }}>
          <button className="gs-btn-red" onClick={submit}>Continue →</button>
        </div>
      </div>
    );
  }

  // ════════════════════════════════════════════════════════════════════════════
  //  HOME
  // ════════════════════════════════════════════════════════════════════════════
  function HomeScreen() {
    return (
      <div>
        <div className="gs-home-hero">
          <div className="gs-home-user">👋 Hello, {user?.name}</div>
          <h1>GullyScore</h1>
          <p>Street Cricket · Live Scoring</p>
        </div>
        <div className="gs-page" style={{ paddingTop:20 }}>
          <div className="gs-section">Quick Actions</div>
          <div className="gs-action-card" onClick={() => setView('new-match')}>
            <div className="gs-action-icon">🏏</div>
            <div>
              <div className="gs-action-title">Start New Match</div>
              <div className="gs-action-sub">Teams · Toss · Live Scoring</div>
            </div>
            <ChevronRight size={18} color="#999" style={{ marginLeft:'auto' }} />
          </div>
          <div className="gs-action-card" onClick={() => setView('history')}>
            <div className="gs-action-icon">📋</div>
            <div>
              <div className="gs-action-title">Match History</div>
              <div className="gs-action-sub">{matches.length} match{matches.length!==1?'es':''} played</div>
            </div>
            <ChevronRight size={18} color="#999" style={{ marginLeft:'auto' }} />
          </div>
          {matches.slice(0,3).map(m => (
            <div key={m.id} className="gs-hist-card" onClick={() => { setMatch(m); setView('scorecard'); }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
                <div>
                  <div style={{ fontWeight:700, fontSize:14 }}>{m.battingFirst.name} <span style={{ color:'#ccc' }}>vs</span> {m.battingSecond.name}</div>
                  <div className="gs-hist-meta">📍 {m.location} · {m.overs} ov · {new Date(m.timestamp).toLocaleDateString('en-IN',{day:'numeric',month:'short'})}</div>
                </div>
                <div style={{ textAlign:'right' }}>
                  <div className="gs-hist-score">{m.inn1.score.runs}/{m.inn1.score.wickets}</div>
                  {m.inn2 && <div style={{ fontSize:12, color:'#555', fontWeight:600 }}>{m.inn2.score.runs}/{m.inn2.score.wickets}</div>}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ════════════════════════════════════════════════════════════════════════════
  //  NEW MATCH FLOW
  // ════════════════════════════════════════════════════════════════════════════
  function NewMatchFlow() {
    const TOTAL = 8;
    const [step, setStep] = useState(0);
    const [location,   setLocation]   = useState('');
    const [teamAName,  setTeamAName]  = useState('');
    const [teamAPlayers, setTeamAPlayers] = useState([]);
    const [teamBName,  setTeamBName]  = useState('');
    const [teamBPlayers, setTeamBPlayers] = useState([]);
    const [overs,      setOvers]      = useState(5);
    const [customOvers, setCustomOvers] = useState('');
    const [rules, setRules] = useState({
      freeHit:      false,  // free hit after NB
      noLBW:        true,   // LBW not applicable
      retireHurt:   false,  // retired hurt allowed
      noBoundaryNB: false,  // no boundary counted off NB
      oneHandOneBounce: false,
      underarmOnly: false,
      customText:   '',
    });
    const [tossWinner, setTossWinner] = useState(null); // 'A' | 'B'
    const [tossSide,   setTossSide]   = useState(null);
    const [spinning,   setSpinning]   = useState(false);
    const [battingFirst, setBattingFirst]   = useState(null);
    const [battingSecond, setBattingSecond] = useState(null);
    const [striker,    setStriker]    = useState(null);
    const [nonStriker, setNonStriker] = useState(null);
    const [openingBowler, setOpeningBowler] = useState(null);

    // ── Player form state ─────────────────────────────────────────────────
    const blankDraft = { name:'', role:'Player', batting:'RHB', bowling:'None' };
    const [draftA, setDraftA] = useState(blankDraft);
    const [draftB, setDraftB] = useState(blankDraft);

    function addPlayer(team, draft, setTeam, setDraft) {
      const name = draft.name.trim();
      if (!name) return showToast('Enter player name');
      if (team.find(p => p.name === name)) return showToast('Player already added');
      if (team.length >= 11) return showToast('Max 11 players');
      // Enforce unique Captain, Vice-Captain, and Wicket Keeper
      if (draft.role === 'C' && team.find(p => p.role === 'C')) return showToast('Only one Captain allowed');
      if (draft.role === 'VC' && team.find(p => p.role === 'VC')) return showToast('Only one Vice-Captain allowed');
      if (draft.role === 'WK' && team.find(p => p.role === 'WK')) return showToast('Only one Wicket Keeper allowed');
      setTeam([...team, { ...draft, name }]);
      setDraft(blankDraft);
    }

    // ── Coin toss ─────────────────────────────────────────────────────────
    function flipCoin() {
      if (spinning || tossWinner) return;
      setSpinning(true);
      setTimeout(() => {
        const side   = Math.random() < 0.5 ? 'Heads' : 'Tails';
        const winner = Math.random() < 0.5 ? 'A' : 'B';
        setTossSide(side);
        setTossWinner(winner);
        setSpinning(false);
      }, 1700);
    }

    // ── Bat or Bowl choice ────────────────────────────────────────────────
    function chooseBatBowl(choice) {
      const teamA = { name: teamAName, players: teamAPlayers };
      const teamB = { name: teamBName, players: teamBPlayers };
      const winner = tossWinner === 'A' ? teamA : teamB;
      const loser  = tossWinner === 'A' ? teamB : teamA;
      if (choice === 'bat') { setBattingFirst(winner); setBattingSecond(loser); }
      else                  { setBattingFirst(loser);  setBattingSecond(winner); }
      setStep(7);
    }

    // ── Start match ───────────────────────────────────────────────────────
    function startMatch() {
      if (!striker || !nonStriker || !openingBowler) return showToast('Select all required players');
      if (striker === nonStriker) return showToast('Striker and non-striker must be different');
      const finalOvers = customOvers ? parseInt(customOvers) : overs;
      const m = {
        id: Date.now(),
        location,
        overs: finalOvers,
        createdBy: user?.name,
        timestamp: new Date().toISOString(),
        battingFirst,
        battingSecond,
        tossWinner: tossWinner === 'A' ? teamAName : teamBName,
        tossSide,
        rules,
        currentInnings: 1,
        inn1: {
          score:    { runs:0, wickets:0, balls:0, extras:0 },
          striker, nonStriker,
          currentBowler: openingBowler,
          lastCompletedBowler: null,
          ballLog: [], currentOver: [], history: [],
          isCompleted: false,
          battedPlayers: [striker, nonStriker],
          battingStats: {
            [striker]:    { name: striker,    runs: 0, balls: 0, fours: 0, sixes: 0 },
            [nonStriker]: { name: nonStriker, runs: 0, balls: 0, fours: 0, sixes: 0 }
          },
          bowlerStats: {
            [openingBowler]: { name: openingBowler, balls: 0, maidens: 0, runs: 0, wickets: 0 }
          }
        },
        inn2: null,
        isCompleted: false,
        winner: null,
        target: null,
      };
      setMatch(m);
      setView('scoring');
    }

    const effectiveOvers = customOvers ? parseInt(customOvers)||0 : overs;
    const canNext = [
      location.trim().length > 0,
      teamAName.trim().length > 0 && teamAPlayers.length >= 2,
      teamBName.trim().length > 0 && teamBPlayers.length >= 2,
      effectiveOvers >= 1 && effectiveOvers <= 50,
      true, // rules step always valid
      !!tossWinner,
      true,
      striker && nonStriker && openingBowler && striker !== nonStriker,
    ];

    const titles = ['Location','Team 1','Team 2','Overs','Match Rules','Coin Toss','Choose Side','Select Players'];

    return (
      <div style={{ minHeight:'100dvh', display:'flex', flexDirection:'column' }}>
        <div className="gs-topbar">
          <button className="gs-back-btn" onClick={() => step===0 ? setView('home') : setStep(s=>s-1)}>
            <ArrowLeft size={17} />
          </button>
          <span className="gs-topbar-title">{titles[step]}</span>
          <div style={{ width:36 }} />
        </div>
        <StepBar step={step} total={TOTAL} />

        <div style={{ flex:1, overflowY:'auto' }}>

          {/* ── STEP 0: Location ── */}
          {step===0 && (
            <div className="gs-page anim-slide-in">
              <div style={{ fontSize:44, marginBottom:12 }}>📍</div>
              <div style={{ fontSize:20, fontWeight:800, fontFamily:'Space Grotesk,sans-serif', marginBottom:4 }}>Where are you playing?</div>
              <div style={{ fontSize:14, color:'#666', marginBottom:24 }}>Enter the ground or locality</div>
              <div className="gs-field">
                <label className="gs-label">Match Location</label>
                <input className="gs-input" placeholder="e.g. Rajiv Gandhi Colony Ground"
                  value={location} onChange={e=>setLocation(e.target.value)} autoFocus
                  onKeyDown={e=>e.key==='Enter'&&canNext[0]&&setStep(1)} />
              </div>
            </div>
          )}

          {/* ── STEP 1: Team A ── */}
          {step===1 && (
            <div className="gs-page anim-slide-in">
              <div style={{ fontSize:44, marginBottom:12 }}>🏏</div>
              <div style={{ fontSize:20, fontWeight:800, fontFamily:'Space Grotesk,sans-serif', marginBottom:4 }}>Team 1 Setup</div>
              <div style={{ fontSize:14, color:'#666', marginBottom:16 }}>Enter team name and add players with roles</div>
              <div className="gs-field">
                <label className="gs-label">Team Name</label>
                <input className="gs-input" placeholder="e.g. Gully Kings"
                  value={teamAName} onChange={e=>setTeamAName(e.target.value)} />
              </div>
              <PlayerForm draft={draftA} setDraft={setDraftA} team={teamAPlayers} setTeam={setTeamAPlayers} label="Add Player" addPlayer={addPlayer} />
              {teamAPlayers.length > 0 && (
                <>
                  <div className="gs-section">Added Players ({teamAPlayers.length})</div>
                  {teamAPlayers.map(p => (
                    <div key={p.name} className="gs-player-item">
                      <div>
                        <div className="gs-player-item-name">{p.name}</div>
                        <div style={{ marginTop:4 }}><AbilityTags player={p} /></div>
                      </div>
                      <button className="gs-player-item-remove"
                        onClick={() => setTeamAPlayers(prev => prev.filter(x => x.name !== p.name))}>×</button>
                    </div>
                  ))}
                </>
              )}
            </div>
          )}

          {/* ── STEP 2: Team B ── */}
          {step===2 && (
            <div className="gs-page anim-slide-in">
              <div style={{ fontSize:44, marginBottom:12 }}>🎯</div>
              <div style={{ fontSize:20, fontWeight:800, fontFamily:'Space Grotesk,sans-serif', marginBottom:4 }}>Team 2 Setup</div>
              <div style={{ fontSize:14, color:'#666', marginBottom:16 }}>Enter team name and add players with roles</div>
              <div className="gs-field">
                <label className="gs-label">Team Name</label>
                <input className="gs-input" placeholder="e.g. Street Strikers"
                  value={teamBName} onChange={e=>setTeamBName(e.target.value)} />
              </div>
              <PlayerForm draft={draftB} setDraft={setDraftB} team={teamBPlayers} setTeam={setTeamBPlayers} label="Add Player" addPlayer={addPlayer} />
              {teamBPlayers.length > 0 && (
                <>
                  <div className="gs-section">Added Players ({teamBPlayers.length})</div>
                  {teamBPlayers.map(p => (
                    <div key={p.name} className="gs-player-item">
                      <div>
                        <div className="gs-player-item-name">{p.name}</div>
                        <div style={{ marginTop:4 }}><AbilityTags player={p} /></div>
                      </div>
                      <button className="gs-player-item-remove"
                        onClick={() => setTeamBPlayers(prev => prev.filter(x => x.name !== p.name))}>×</button>
                    </div>
                  ))}
                </>
              )}
            </div>
          )}

          {/* ── STEP 3: Overs ── */}
          {step===3 && (
            <div className="gs-page anim-slide-in">
              <div style={{ fontSize:44, marginBottom:12 }}>⏱</div>
              <div style={{ fontSize:20, fontWeight:800, fontFamily:'Space Grotesk,sans-serif', marginBottom:4 }}>How Many Overs?</div>
              <div style={{ fontSize:14, color:'#666', marginBottom:20 }}>Pick a preset or enter a custom number</div>
              <div className="gs-overs-grid">
                {[2,5,6,10,20].map(o => (
                  <button key={o}
                    className={`gs-over-opt ${!customOvers && overs===o ? 'sel' : ''}`}
                    onClick={() => { setOvers(o); setCustomOvers(''); }}>
                    {o}
                  </button>
                ))}
              </div>
              <div className="gs-overs-custom">
                <label htmlFor="custom-overs">Custom:</label>
                <input id="custom-overs" type="number" min={1} max={50}
                  placeholder="e.g. 7"
                  value={customOvers}
                  onChange={e => setCustomOvers(e.target.value.replace(/\D/g,'').slice(0,2))}
                />
                <span style={{ fontSize:13, color:'#999' }}>overs</span>
              </div>
              <div style={{ textAlign:'center', marginTop:14, fontSize:14, color:'#555' }}>
                Selected: <strong style={{ color:'#dc2626' }}>{effectiveOvers} overs</strong> ({effectiveOvers*6} balls)
              </div>
            </div>
          )}

          {/* ── STEP 4: Match Rules ── */}
          {step===4 && (
            <div className="gs-page anim-slide-in">
              <div style={{ fontSize:44, marginBottom:12 }}>📋</div>
              <div style={{ fontSize:20, fontWeight:800, fontFamily:'Space Grotesk,sans-serif', marginBottom:4 }}>Match Rules</div>
              <div style={{ fontSize:14, color:'#666', marginBottom:4 }}>Customise the playing conditions</div>
              <div style={{ fontSize:12, color:'#999', marginBottom:20 }}>These rules apply to both innings</div>

              <div className="gs-card" style={{ padding:'0 14px', marginBottom:14 }}>
                <RuleToggle
                  id="rule-freehit"
                  label="⚡ Free Hit after No Ball"
                  desc="Next delivery after NB is a free hit — batter cannot be dismissed (except run out)"
                  value={rules.freeHit}
                  onChange={v => setRules(r => ({ ...r, freeHit:v }))}
                />
                <RuleToggle
                  id="rule-nolbw"
                  label="🚫 No LBW"
                  desc="LBW not applicable (standard gully cricket rule) — always ON"
                  value={rules.noLBW}
                  locked={true}
                  onChange={() => {}}
                />
                <RuleToggle
                  id="rule-retire"
                  label="🏥 Retired Hurt Allowed"
                  desc="Batters can retire and return later in the innings"
                  value={rules.retireHurt}
                  onChange={v => setRules(r => ({ ...r, retireHurt:v }))}
                />
                <RuleToggle
                  id="rule-no-nb-boundary"
                  label="🔴 No Boundary off No Ball"
                  desc="If batter hits 4 or 6 off a NB, only 1 run (penalty) is added, no boundary runs"
                  value={rules.noBoundaryNB}
                  onChange={v => setRules(r => ({ ...r, noBoundaryNB:v }))}
                />
                <RuleToggle
                  id="rule-one-hand-one-bounce"
                  label="✋ One Hand One Bounce"
                  desc="One hand one bounce catch counts as OUT"
                  value={rules.oneHandOneBounce}
                  onChange={v => setRules(r => ({ ...r, oneHandOneBounce:v }))}
                />
                <RuleToggle
                  id="rule-underarm"
                  label="🎳 Underarm Bowling Only"
                  desc="Bowlers must bowl underarm (no overarm allowed)"
                  value={rules.underarmOnly}
                  onChange={v => setRules(r => ({ ...r, underarmOnly:v }))}
                />
              </div>

              <div className="gs-card" style={{ marginBottom:14 }}>
                <div style={{ fontWeight:700, fontSize:14, marginBottom:6 }}>✍️ Custom Match Instructions</div>
                <textarea
                  className="gs-input"
                  placeholder="e.g. Ball hitting neighbor's wall is OUT. Batter must retire after scoring 30 runs."
                  value={rules.customText}
                  onChange={e => setRules(r => ({ ...r, customText: e.target.value }))}
                  rows={2}
                  style={{ resize:'vertical', fontSize:13, minHeight:60, padding:'10px' }}
                />
              </div>

              <div style={{ background:'#fff8e1', border:'1.5px solid #fde68a', borderRadius:12, padding:'10px 14px', fontSize:12, color:'#92400e' }}>
                <div style={{ fontWeight:700, marginBottom:4 }}>📖 Common Gully Rules</div>
                <div>• One hand one bounce = out (toggled above or handle via wicket options)</div>
                <div>• Ball hitting the wall = 4 runs</div>
                <div>• No run-up by bowlers</div>
                <div>• Batter's decision is final</div>
              </div>
            </div>
          )}

          {/* ── STEP 5: Toss ── */}
          {step===5 && (
            <div className="gs-page anim-slide-in" style={{ textAlign:'center' }}>
              <div style={{ fontSize:20, fontWeight:800, fontFamily:'Space Grotesk,sans-serif', marginBottom:4 }}>Coin Toss</div>
              <div style={{ fontSize:13, color:'#666', marginBottom:4 }}>{teamAName} vs {teamBName}</div>
              <div style={{ fontSize:13, color:'#999', marginBottom:4 }}>Tap the coin once to flip!</div>
              <div className="gs-coin-wrap">
                <div className="gs-coin-scene">
                  <div className={`gs-coin ${spinning?'spinning':''}`} onClick={flipCoin}>
                    <div className="gs-coin-face gs-coin-front">H</div>
                    <div className="gs-coin-face gs-coin-back">T</div>
                  </div>
                </div>
                {!tossWinner && !spinning && <div className="gs-coin-tap-hint">👆 Tap coin to flip</div>}
                {spinning && <div className="gs-coin-tap-hint" style={{ color:'#dc2626', fontWeight:700 }}>Flipping...</div>}
                {tossWinner && (
                  <div className="gs-coin-result">
                    <div className="gs-coin-result-label">Result</div>
                    <div className="gs-coin-result-val">{tossSide}!</div>
                    <div style={{ fontSize:15, marginTop:8, fontWeight:700 }}>
                      🏆 {tossWinner==='A'?teamAName:teamBName} wins the toss!
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── STEP 6: Bat or Bowl ── */}
          {step===6 && (
            <div className="gs-page anim-slide-in">
              <div style={{ textAlign:'center', marginBottom:24 }}>
                <div style={{ fontSize:13, color:'#999', marginBottom:4 }}>Toss won by</div>
                <div style={{ fontSize:22, fontWeight:800, fontFamily:'Space Grotesk,sans-serif' }}>
                  {tossWinner==='A' ? teamAName : teamBName}
                </div>
                <div style={{ fontSize:14, color:'#666', marginTop:6 }}>Choose to bat or bowl first</div>
              </div>
              <div style={{ display:'flex', gap:14 }}>
                <button className="gs-choice-card bat"  onClick={() => chooseBatBowl('bat')}>
                  <span>🏏</span><span style={{ fontSize:16, fontWeight:800, color:'#dc2626' }}>BAT</span>
                </button>
                <button className="gs-choice-card bowl" onClick={() => chooseBatBowl('bowl')}>
                  <span>🎳</span><span style={{ fontSize:16, fontWeight:800, color:'#2563eb' }}>BOWL</span>
                </button>
              </div>
            </div>
          )}

          {/* ── STEP 7: Openers + Bowler ── */}
          {step===7 && (
            <div className="gs-page anim-slide-in">
              <div style={{ fontSize:20, fontWeight:800, fontFamily:'Space Grotesk,sans-serif', marginBottom:4 }}>Select Players</div>
              <div style={{ fontSize:13, color:'#666', marginBottom:20 }}>
                {battingFirst?.name} batting · {battingSecond?.name} bowling
              </div>

              {/* Striker */}
              <div style={{ marginBottom:18 }}>
                <div className="gs-section">🏏 STRIKER {striker&&<span style={{color:'#dc2626'}}>· {striker}</span>}</div>
                <div className="gs-select-list">
                  {battingFirst?.players.map(p => (
                    <button key={p.name}
                      className={`gs-select-item ${striker===p.name?'selected-red':''} ${nonStriker===p.name?'disabled':''}`}
                      disabled={nonStriker===p.name}
                      style={{ opacity:nonStriker===p.name?0.35:1 }}
                      onClick={() => setStriker(p.name===striker?null:p.name)}>
                      <div>
                        <div>{p.name}</div>
                        <AbilityTags player={p} />
                      </div>
                      {striker===p.name && <span className="gs-select-badge badge-striker">Striker ★</span>}
                    </button>
                  ))}
                </div>
              </div>

              {/* Non-Striker */}
              <div style={{ marginBottom:18 }}>
                <div className="gs-section">🏏 NON-STRIKER {nonStriker&&<span style={{color:'#2563eb'}}>· {nonStriker}</span>}</div>
                <div className="gs-select-list">
                  {battingFirst?.players.map(p => (
                    <button key={p.name}
                      className={`gs-select-item ${nonStriker===p.name?'selected-blue':''}`}
                      disabled={striker===p.name}
                      style={{ opacity:striker===p.name?0.35:1 }}
                      onClick={() => setNonStriker(p.name===nonStriker?null:p.name)}>
                      <div>
                        <div>{p.name}</div>
                        <AbilityTags player={p} />
                      </div>
                      {nonStriker===p.name && <span className="gs-select-badge badge-non">Non-Striker</span>}
                    </button>
                  ))}
                </div>
              </div>

              {/* Bowler */}
              <div style={{ marginBottom:18 }}>
                <div className="gs-section">🎳 OPENING BOWLER {openingBowler&&<span style={{color:'#15803d'}}>· {openingBowler}</span>}</div>
                <div className="gs-select-list">
                  {battingSecond?.players.filter(p => !isWicketKeeper(p)).map(p => (
                    <button key={p.name}
                      className={`gs-select-item ${openingBowler===p.name?'selected-green':''}`}
                      onClick={() => setOpeningBowler(p.name===openingBowler?null:p.name)}>
                      <div>
                        <div>{p.name}</div>
                        <AbilityTags player={p} />
                      </div>
                      {openingBowler===p.name && <span className="gs-select-badge badge-bowler">Bowler ⚡</span>}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {step !== 6 && (
          <div className="gs-sticky-bottom">
            <button className="gs-btn-red"
              disabled={!canNext[step]}
              onClick={() => {
                if (step===5 && !tossWinner) return showToast('Flip the coin first!');
                if (step===7) return startMatch();
                setStep(s=>s+1);
              }}>
              {step===7 ? '🏏 Start Match!' : 'Continue →'}
            </button>
          </div>
        )}
      </div>
    );
  }

  // ════════════════════════════════════════════════════════════════════════════
  //  INNINGS BREAK
  // ════════════════════════════════════════════════════════════════════════════
  function InningsBreakScreen() {
    const m = match;
    if (!m) return null;
    const inn1 = m.inn1;
    const target = inn1.score.runs + 1;

    // Setup for 2nd innings
    const [striker2,    setStriker2]    = useState(null);
    const [nonStriker2, setNonStriker2] = useState(null);
    const [bowler2,     setBowler2]     = useState(null);

    function startSecondInnings() {
      if (!striker2 || !nonStriker2 || !bowler2) return showToast('Select all players');
      if (striker2 === nonStriker2) return showToast('Striker and non-striker must be different');
      const inn2 = {
        score: { runs:0, wickets:0, balls:0, extras:0 },
        striker: striker2, nonStriker: nonStriker2,
        currentBowler: bowler2,
        lastCompletedBowler: null,
        ballLog: [], currentOver: [], history: [],
        isCompleted: false,
        battedPlayers: [striker2, nonStriker2],
        battingStats: {
          [striker2]:    { name: striker2,    runs: 0, balls: 0, fours: 0, sixes: 0 },
          [nonStriker2]: { name: nonStriker2, runs: 0, balls: 0, fours: 0, sixes: 0 }
        },
        bowlerStats: {
          [bowler2]: { name: bowler2, balls: 0, maidens: 0, runs: 0, wickets: 0 }
        }
      };
      const updated = { ...m, currentInnings:2, inn2, target };
      setMatch(updated);
      setView('scoring');
    }

    const battingTeam2  = m.battingSecond;
    const bowlingTeam2  = m.battingFirst;

    return (
      <div style={{ minHeight:'100dvh', display:'flex', flexDirection:'column' }}>
        {/* Hero */}
        <div className="gs-innings-break">
          <div className="gs-innings-break-label">1st Innings Complete</div>
          <div className="gs-innings-break-score">
            {inn1.score.runs}<span style={{ opacity:0.3, fontWeight:300 }}>/</span>{inn1.score.wickets}
          </div>
          <div className="gs-innings-break-team">{m.battingFirst.name} · {overStr(inn1.score.balls)} overs</div>
          <div className="gs-target-pill">🎯 Target: {target} runs</div>
          <div style={{ fontSize:13, color:'rgba(255,255,255,0.5)', marginTop:10 }}>
            {battingTeam2.name} needs {target} in {m.overs} overs
          </div>
        </div>

        <div className="gs-page" style={{ flex:1 }}>
          <div style={{ fontSize:16, fontWeight:800, fontFamily:'Space Grotesk,sans-serif', marginBottom:4 }}>2nd Innings Setup</div>
          <div style={{ fontSize:13, color:'#666', marginBottom:16 }}>
            {battingTeam2.name} batting · {bowlingTeam2.name} bowling
          </div>

          {/* Striker */}
          <div style={{ marginBottom:16 }}>
            <div className="gs-section">🏏 OPENER (STRIKER) {striker2&&<span style={{color:'#dc2626'}}>· {striker2}</span>}</div>
            <div className="gs-select-list">
              {battingTeam2.players.map(p => (
                <button key={p.name}
                  className={`gs-select-item ${striker2===p.name?'selected-red':''}`}
                  disabled={nonStriker2===p.name}
                  style={{ opacity:nonStriker2===p.name?0.35:1 }}
                  onClick={() => setStriker2(p.name===striker2?null:p.name)}>
                  <div><div>{p.name}</div><AbilityTags player={p} /></div>
                  {striker2===p.name && <span className="gs-select-badge badge-striker">Striker ★</span>}
                </button>
              ))}
            </div>
          </div>

          {/* Non-Striker */}
          <div style={{ marginBottom:16 }}>
            <div className="gs-section">🏏 OPENER (NON-STRIKER) {nonStriker2&&<span style={{color:'#2563eb'}}>· {nonStriker2}</span>}</div>
            <div className="gs-select-list">
              {battingTeam2.players.map(p => (
                <button key={p.name}
                  className={`gs-select-item ${nonStriker2===p.name?'selected-blue':''}`}
                  disabled={striker2===p.name}
                  style={{ opacity:striker2===p.name?0.35:1 }}
                  onClick={() => setNonStriker2(p.name===nonStriker2?null:p.name)}>
                  <div><div>{p.name}</div><AbilityTags player={p} /></div>
                  {nonStriker2===p.name && <span className="gs-select-badge badge-non">Non-Striker</span>}
                </button>
              ))}
            </div>
          </div>

          {/* Bowler */}
          <div style={{ marginBottom:16 }}>
            <div className="gs-section">🎳 OPENING BOWLER {bowler2&&<span style={{color:'#15803d'}}>· {bowler2}</span>}</div>
            <div className="gs-select-list">
              {bowlingTeam2.players.filter(p => !isWicketKeeper(p)).map(p => (
                <button key={p.name}
                  className={`gs-select-item ${bowler2===p.name?'selected-green':''}`}
                  onClick={() => setBowler2(p.name===bowler2?null:p.name)}>
                  <div><div>{p.name}</div><AbilityTags player={p} /></div>
                  {bowler2===p.name && <span className="gs-select-badge badge-bowler">Bowler ⚡</span>}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="gs-sticky-bottom">
          <button className="gs-btn-red"
            disabled={!striker2||!nonStriker2||!bowler2||striker2===nonStriker2}
            onClick={startSecondInnings}>
            🏏 Start 2nd Innings
          </button>
        </div>
      </div>
    );
  }

  // Nested ScoringScreen removed

  // ════════════════════════════════════════════════════════════════════════════
  //  SCORECARD
  // ════════════════════════════════════════════════════════════════════════════
  function ScorecardScreen() {
    const m = match;
    if (!m) return null;
    const inn1 = m.inn1;
    const inn2 = m.inn2;

    function InningsCard({ inn, teamName, label, isChasing, target }) {
      if (!inn) return null;
      return (
        <div style={{
          background: label==='1st'?'#dc2626':'#1d4ed8',
          borderRadius:16, padding:'18px 18px 14px', marginBottom:14,
          boxShadow: label==='1st'?'0 6px 20px rgba(220,38,38,0.25)':'0 6px 20px rgba(29,78,216,0.25)'
        }}>
          <div style={{ fontSize:11, color:'rgba(255,255,255,0.65)', fontWeight:700, marginBottom:2 }}>
            {label} Innings · {teamName}
          </div>
          <div style={{ fontFamily:'Space Grotesk,sans-serif', fontSize:48, fontWeight:800, color:'#fff', lineHeight:1 }}>
            {inn.score.runs}<span style={{ opacity:0.35, fontWeight:300 }}>/</span>{inn.score.wickets}
          </div>
          <div style={{ fontSize:13, color:'rgba(255,255,255,0.65)', marginTop:4 }}>
            {overStr(inn.score.balls)} ov · CRR {crr(inn.score.runs, inn.score.balls)}
            {isChasing && target && <> · Target {target}</>}
          </div>
        </div>
      );
    }

    return (
      <div>
        <div className="gs-topbar">
          <button className="gs-back-btn" onClick={() => setView('home')}><ArrowLeft size={17} /></button>
          <span className="gs-topbar-title">Scorecard</span>
          <div style={{ width:36 }} />
        </div>
        <div className="gs-page anim-fade-up">
          {/* Winner */}
          {m.winner && (
            <div style={{ textAlign:'center', padding:'12px 0 16px' }}>
              <div style={{ fontSize:14, color:'#666', marginBottom:4 }}>Match Result</div>
              <div style={{ fontFamily:'Space Grotesk,sans-serif', fontSize:22, fontWeight:800 }}>
                🏆 {m.winner === 'Tie' ? 'Match Tied!' : `${m.winner} wins!`}
              </div>
            </div>
          )}

          <InningsCard inn={inn1} teamName={m.battingFirst.name} label="1st" />
          <BattingScorecardTable inn={inn1} battingTeam={m.battingFirst} />
          <BowlerScorecardTable inn={inn1} bowlingTeam={m.battingSecond} />
          {inn2 && (
            <>
              <InningsCard inn={inn2} teamName={m.battingSecond.name} label="2nd" isChasing target={m.target} />
              <BattingScorecardTable inn={inn2} battingTeam={m.battingSecond} />
              <BowlerScorecardTable inn={inn2} bowlingTeam={m.battingFirst} />
            </>
          )}

          {/* Stats */}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:14 }}>
            {[
              { l:'Runs (Inn1)',    v:inn1.score.runs,    c:'#dc2626' },
              { l:'Wickets (Inn1)', v:inn1.score.wickets, c:'#2563eb' },
              ...(inn2?[
                { l:'Runs (Inn2)',    v:inn2.score.runs,    c:'#16a34a' },
                { l:'Wickets (Inn2)', v:inn2.score.wickets, c:'#d97706' },
              ]:[]),
            ].map(({ l,v,c }) => (
              <div key={l} className="gs-card" style={{ marginBottom:0 }}>
                <div style={{ fontSize:11, color:'#999', marginBottom:4 }}>{l}</div>
                <div style={{ fontFamily:'Space Grotesk,sans-serif', fontSize:24, fontWeight:800, color:c }}>{v}</div>
              </div>
            ))}
          </div>

          {/* Match info */}
          <div className="gs-card">
            {[
              ['📍 Location',  m.location],
              ['⏱ Format',    `${m.overs} overs`],
              ['🪙 Toss',     `${m.tossWinner} won (${m.tossSide})`],
              ['🏏 Bat 1st',  m.battingFirst.name],
              ['📅 Date',     new Date(m.timestamp).toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'long',year:'numeric'})],
              ['👤 Scored by', m.createdBy],
            ].map(([l,v]) => (
              <div key={l} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', gap:12, paddingBottom:8, marginBottom:8, borderBottom:'1px solid #f5f5f5' }}>
                <span style={{ fontSize:13, color:'#666' }}>{l}</span>
                <span style={{ fontSize:13, fontWeight:700, color:'#111', textAlign:'right' }}>{v}</span>
              </div>
            ))}
          </div>

          {/* Match Rules & Instructions */}
          <div className="gs-card">
            <div className="gs-section">📋 Match Rules & Instructions</div>
            <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
              {[
                m.rules?.freeHit ? "⚡ Free Hit after No Ball: Enabled" : "No Ball: Enabled (but NO Free Hit ❌)",
                m.rules?.oneHandOneBounce && "✋ One Hand One Bounce catches count as OUT",
                m.rules?.underarmOnly && "🎳 Underarm Bowling Only",
                m.rules?.retireHurt && "🏥 Retired Hurt Allowed",
                m.rules?.noBoundaryNB && "🔴 No Boundary off No Ball penalty only",
              ].filter(Boolean).map(text => (
                <div key={text} style={{ fontSize:12, color:'#444', display:'flex', alignItems:'center', gap:6 }}>
                  <span style={{ color:'#dc2626', fontWeight:'bold' }}>•</span>
                  <span>{text}</span>
                </div>
              ))}
              {m.rules?.customText?.trim() && (
                <div style={{ marginTop:8, paddingTop:8, borderTop:'1px solid #eee' }}>
                  <div style={{ fontSize:11, fontWeight:700, color:'#888', textTransform:'uppercase', marginBottom:2 }}>✍️ Custom Ground Rules</div>
                  <div style={{ fontSize:12, color:'#333', fontStyle:'italic', whiteSpace:'pre-wrap' }}>"{m.rules.customText}"</div>
                </div>
              )}
            </div>
          </div>

          {/* Ball logs */}
          {[{ inn:inn1, label:`1st Inn (${m.battingFirst.name})` }, { inn:inn2, label:`2nd Inn (${m.battingSecond.name})` }].map(({ inn, label }) => inn && (
            <div key={label} className="gs-card">
              <div className="gs-section">{label}</div>
              <div style={{ display:'flex', flexWrap:'wrap', gap:5 }}>
                {inn.ballLog.map((b,i) => <div key={i} className={chipCls(b)}>{b.label}</div>)}
              </div>
            </div>
          ))}

          {/* Teams */}
          {[m.battingFirst, m.battingSecond].map(team => (
            <div key={team.name} className="gs-card">
              <div className="gs-section">{team.name} · Players</div>
              {team.players.map(p => (
                <div key={p.name} className="gs-player-item" style={{ marginBottom:6 }}>
                  <div>
                    <div className="gs-player-item-name">{p.name}</div>
                    <div style={{ marginTop:3 }}><AbilityTags player={p} /></div>
                  </div>
                </div>
              ))}
            </div>
          ))}

          <button className="gs-btn-red" onClick={() => setView('home')}>← Back to Home</button>
        </div>
      </div>
    );
  }

  // ════════════════════════════════════════════════════════════════════════════
  //  HISTORY
  // ════════════════════════════════════════════════════════════════════════════
  function HistoryScreen() {
    return (
      <div>
        <div className="gs-topbar">
          <button className="gs-back-btn" onClick={() => setView('home')}><ArrowLeft size={17} /></button>
          <span className="gs-topbar-title">Match History</span>
          <div style={{ width:36 }} />
        </div>
        <div className="gs-page">
          {matches.length===0 ? (
            <div style={{ textAlign:'center', padding:'48px 24px' }}>
              <div style={{ fontSize:44, marginBottom:12 }}>🏏</div>
              <div style={{ fontSize:16, fontWeight:700, color:'#333' }}>No matches yet</div>
              <button className="gs-btn-red" style={{ marginTop:20 }} onClick={()=>setView('new-match')}>Start a Match</button>
            </div>
          ) : matches.map(m => (
            <div key={m.id} className="gs-hist-card" onClick={() => { setMatch(m); setView('scorecard'); }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
                <div>
                  <div style={{ fontWeight:800, fontSize:15, fontFamily:'Space Grotesk,sans-serif' }}>{m.battingFirst?.name}</div>
                  <div style={{ fontSize:12, color:'#666' }}>vs {m.battingSecond?.name}</div>
                  <div style={{ fontSize:11, color:'#999', marginTop:2 }}>📍 {m.location} · {m.overs} ov · {new Date(m.timestamp).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}</div>
                </div>
                <div style={{ textAlign:'right' }}>
                  <div className="gs-hist-score">{m.inn1?.score.runs}/{m.inn1?.score.wickets}</div>
                  {m.inn2 && <div style={{ fontSize:13, fontWeight:700 }}>{m.inn2.score.runs}/{m.inn2.score.wickets}</div>}
                  {m.winner && <div style={{ fontSize:11, color:'#16a34a', fontWeight:700, marginTop:2 }}>🏆 {m.winner}</div>}
                </div>
              </div>
              <div style={{ marginTop:8, paddingTop:8, borderTop:'1px solid #f0f0f0', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <span style={{ fontSize:11, color:'#bbb' }}>By {m.createdBy}</span>
                <ChevronRight size={13} color="#ccc" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ════════════════════════════════════════════════════════════════════════════
  //  ROOT
  // ════════════════════════════════════════════════════════════════════════════
  if (!user) return <div className="gs-app"><LoginScreen /></div>;
  return (
    <div className="gs-app">
      {view==='home'          && <HomeScreen />}
      {view==='new-match'     && <NewMatchFlow />}
      {view==='scoring'       && <ScoringScreen match={match} setMatch={setMatch} matches={matches} setView={setView} showToast={showToast} persistMatches={persistMatches} />}
      {view==='innings-break' && <InningsBreakScreen />}
      {view==='scorecard'     && <ScorecardScreen />}
      {view==='history'       && <HistoryScreen />}
      {toast && <div className="gs-toast">{toast}</div>}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
//  SCORING SCREEN (Extracted to top-level to preserve local state)
// ════════════════════════════════════════════════════════════════════════════
function ScoringScreen({ match, setMatch, matches, setView, showToast, persistMatches }) {
  const [showBowlerPicker, setShowBowlerPicker] = useState(false);
  const [showNBModal,      setShowNBModal]      = useState(false);
  const [nbRunsSelected,   setNbRunsSelected]   = useState(0);
  const [isFreeHit,        setIsFreeHit]        = useState(false);
  const [showRulesModal,   setShowRulesModal]   = useState(false);
  const [showBatterPicker, setShowBatterPicker] = useState(false);
  const [pendingBowlerRotation, setPendingBowlerRotation] = useState(false);

  if (!match) return null;
  const m = match;
  const inningsNum  = m.currentInnings;
  const inn         = inningsNum === 1 ? m.inn1 : m.inn2;
  const battingTeam = inningsNum === 1 ? m.battingFirst : m.battingSecond;
  const bowlingTeam = inningsNum === 1 ? m.battingSecond : m.battingFirst;
  if (!inn) return null;

  const maxBalls   = m.overs * 6;
  const maxWickets = battingTeam.players.length - 1;
  const progress   = Math.min((inn.score.balls / maxBalls) * 100, 100);
  const target     = m.target || null;
  const runsNeeded = target ? target - inn.score.runs : null;
  const ballsLeft  = maxBalls - inn.score.balls;

  const strikerStats = inn.striker ? inn.battingStats?.[inn.striker] : null;
  const nonStrikerStats = inn.nonStriker ? inn.battingStats?.[inn.nonStriker] : null;
  const activeBowlerStats = inn.currentBowler ? inn.bowlerStats?.[inn.currentBowler] : null;

  function getSR(runs, balls) {
    if (balls === 0) return '0.0';
    return ((runs / balls) * 100).toFixed(1);
  }

  function getEcon(runs, balls) {
    if (balls === 0) return '0.0';
    return ((runs / balls) * 6).toFixed(1);
  }

  // ── Record a ball ────────────────────────────────────────────────────
  function recordBall(runs, type='normal') {
    if (!match) return;

    let wicketFellAndNeedsBatter = false;
    let overJustEnded = false;

    const cm = JSON.parse(JSON.stringify(match));
    const inn = inningsNum === 1 ? cm.inn1 : cm.inn2;

    // undo snapshot
    const snap = JSON.parse(JSON.stringify(match));
    if (cm.currentInnings===1) snap.inn1.history = [];
    else snap.inn2.history = [];
    inn.history = [...(inn.history || []), snap];

    // Build chip label
    let label;
    let finalRuns = runs;
    if      (type==='W')  label = isFreeHit ? 'FH•' : 'W';
    else if (type==='WD') label = 'Wd';
    else if (type==='NB') {
      finalRuns = (cm.rules?.noBoundaryNB && (runs === 4 || runs === 6)) ? 0 : runs;
      label = finalRuns > 0 ? `Nb+${finalRuns}` : 'Nb';
    }
    else if (runs===0)    label = '•';
    else                  label = String(runs);

    inn.ballLog     = [...inn.ballLog,    { label, type, runs: finalRuns }];
    inn.currentOver = [...(inn.currentOver||[]), { label, type, runs: finalRuns }];

    if (!inn.battingStats) inn.battingStats = {};
    const strikerStat = inn.striker ? inn.battingStats[inn.striker] : null;

    if (!inn.bowlerStats) inn.bowlerStats = {};
    if (inn.currentBowler && !inn.bowlerStats[inn.currentBowler]) {
      inn.bowlerStats[inn.currentBowler] = { name: inn.currentBowler, balls: 0, maidens: 0, runs: 0, wickets: 0 };
    }
    const bowlerStat = inn.currentBowler ? inn.bowlerStats[inn.currentBowler] : null;

    if (type==='normal') {
      inn.score.runs  += runs;
      inn.score.balls += 1;

      if (strikerStat) {
        strikerStat.runs += runs;
        strikerStat.balls += 1;
        if (runs === 4) strikerStat.fours += 1;
        if (runs === 6) strikerStat.sixes += 1;
      }

      if (bowlerStat) {
        bowlerStat.balls += 1;
        bowlerStat.runs += runs;
      }

      if (runs%2!==0) [inn.striker,inn.nonStriker]=[inn.nonStriker,inn.striker];
      if (inn.score.balls%6===0) {
        [inn.striker,inn.nonStriker]=[inn.nonStriker,inn.striker];
        
        if (bowlerStat) {
          const overRuns = inn.currentOver.reduce((sum, b) => {
            if (b.type === 'normal') return sum + b.runs;
            if (b.type === 'WD') return sum + 1;
            if (b.type === 'NB') return sum + 1 + b.runs;
            return sum;
          }, 0);
          if (overRuns === 0) {
            bowlerStat.maidens += 1;
          }
        }

        inn.currentOver = [];
        overJustEnded = true;
      }
    } else if (type==='WD') {
      inn.score.runs   += 1;
      inn.score.extras += 1;
      
      if (bowlerStat) {
        bowlerStat.runs += 1;
      }
    } else if (type==='NB') {
      inn.score.runs   += 1 + finalRuns;
      inn.score.extras += 1;
      if (strikerStat) {
        strikerStat.runs += finalRuns;
        strikerStat.balls += 1;
        if (finalRuns === 4) strikerStat.fours += 1;
        if (finalRuns === 6) strikerStat.sixes += 1;
      }
      
      if (bowlerStat) {
        bowlerStat.runs += 1 + finalRuns;
      }

      if (finalRuns % 2 !== 0) [inn.striker, inn.nonStriker] = [inn.nonStriker, inn.striker];
    } else if (type==='W') {
      if (strikerStat) {
        strikerStat.balls += 1;
      }
      if (bowlerStat) {
        bowlerStat.balls += 1;
      }
      if (!isFreeHit) {
        inn.score.wickets += 1;
        inn.score.balls   += 1;
        if (strikerStat) {
          strikerStat.dismissed = true;
        }
        if (bowlerStat) {
          bowlerStat.wickets += 1;
        }
        if (inn.score.balls%6===0) {
          if (bowlerStat) {
            const overRuns = inn.currentOver.reduce((sum, b) => {
              if (b.type === 'normal') return sum + b.runs;
              if (b.type === 'WD') return sum + 1;
              if (b.type === 'NB') return sum + 1 + b.runs;
              return sum;
            }, 0);
            if (overRuns === 0) {
              bowlerStat.maidens += 1;
            }
          }
          inn.currentOver = [];
          overJustEnded = true;
        }
        
        const allOut  = inn.score.wickets >= maxWickets;
        const oversUp = inn.score.balls   >= maxBalls;
        if (!allOut && !oversUp) {
          inn.striker = null;
          wicketFellAndNeedsBatter = true;
        } else {
          inn.striker = null;
        }
      } else {
        inn.score.balls += 1;
        if (inn.score.balls%6===0) {
          if (bowlerStat) {
            const overRuns = inn.currentOver.reduce((sum, b) => {
              if (b.type === 'normal') return sum + b.runs;
              if (b.type === 'WD') return sum + 1;
              if (b.type === 'NB') return sum + 1 + b.runs;
              return sum;
            }, 0);
            if (overRuns === 0) {
              bowlerStat.maidens += 1;
            }
          }
          inn.currentOver = [];
          overJustEnded = true;
        }
      }
    }

    // ── 2nd innings: check if target reached ──
    if (inningsNum===2 && target && inn.score.runs >= target) {
      inn.isCompleted = true;
      cm.isCompleted  = true;
      cm.winner       = battingTeam.name;
      const saved = [cm, ...matches.filter(x=>x.id!==cm.id)];
      persistMatches(saved);
      setMatch(cm);
      setTimeout(() => { setView('scorecard'); }, 50);
      return;
    }

    // ── Innings end check ──
    const allOut  = inn.score.wickets >= maxWickets;
    const oversUp = inn.score.balls   >= maxBalls;

    if (allOut || oversUp) {
      inn.isCompleted = true;
      if (inningsNum===1) {
        const saved = [cm, ...matches.filter(x=>x.id!==cm.id)];
        persistMatches(saved);
        setMatch(cm);
        setTimeout(() => { setView('innings-break'); }, 50);
      } else {
        cm.isCompleted = true;
        if (inn.score.runs > cm.inn1.score.runs)      cm.winner = battingTeam.name;
        else if (inn.score.runs < cm.inn1.score.runs) cm.winner = cm.battingFirst.name;
        else                                           cm.winner = 'Tie';
        const saved = [cm, ...matches.filter(x=>x.id!==cm.id)];
        persistMatches(saved);
        setMatch(cm);
        setTimeout(() => { setView('scorecard'); }, 50);
      }
      return;
    }

    if (overJustEnded) {
      inn.lastCompletedBowler = inn.currentBowler;
    }

    // Set match state
    setMatch(cm);

    // Update free hit state
    if (type === 'NB' && cm.rules?.freeHit) {
      setIsFreeHit(true);
    } else if (type !== 'NB') {
      setIsFreeHit(false);
    }

    if (wicketFellAndNeedsBatter && overJustEnded) {
      setPendingBowlerRotation(true);
      setShowBatterPicker(true);
    } else if (wicketFellAndNeedsBatter) {
      setShowBatterPicker(true);
    } else if (overJustEnded) {
      setShowBowlerPicker(true);
    }
  }

  function undo() {
    setMatch(prev => {
      if (!prev) return prev;
      const inn = prev.currentInnings===1 ? prev.inn1 : prev.inn2;
      if (!inn?.history?.length) return prev;
      return inn.history[inn.history.length-1];
    });
  }

  function selectNextBowler(bowlerName) {
    setMatch(prev => {
      const cm = JSON.parse(JSON.stringify(prev));
      const inn = cm.currentInnings===1 ? cm.inn1 : cm.inn2;
      inn.currentBowler = bowlerName;
      if (!inn.bowlerStats) inn.bowlerStats = {};
      if (!inn.bowlerStats[bowlerName]) {
        inn.bowlerStats[bowlerName] = { name: bowlerName, balls: 0, maidens: 0, runs: 0, wickets: 0 };
      }
      return cm;
    });
    setShowBowlerPicker(false);
  }

  function selectNextBatter(batterName) {
    setMatch(prev => {
      if (!prev) return prev;
      const cm = JSON.parse(JSON.stringify(prev));
      const inn = cm.currentInnings === 1 ? cm.inn1 : cm.inn2;
      inn.striker = batterName;
      inn.battedPlayers = [...(inn.battedPlayers || []), batterName];
      if (!inn.battingStats) inn.battingStats = {};
      if (!inn.battingStats[batterName]) {
        inn.battingStats[batterName] = { name: batterName, runs: 0, balls: 0, fours: 0, sixes: 0 };
      }
      return cm;
    });
    setShowBatterPicker(false);

    if (pendingBowlerRotation) {
      setPendingBowlerRotation(false);
      setShowBowlerPicker(true);
    }
  }

  function endInnings() {
    const cm = JSON.parse(JSON.stringify(match));
    const inn = cm.currentInnings===1 ? cm.inn1 : cm.inn2;
    inn.isCompleted = true;
    if (cm.currentInnings===1) {
      const saved = [cm, ...matches.filter(x=>x.id!==cm.id)];
      persistMatches(saved);
      setMatch(cm);
      setView('innings-break');
    } else {
      cm.isCompleted = true;
      if (inn.score.runs > cm.inn1.score.runs)      cm.winner = battingTeam.name;
      else if (inn.score.runs < cm.inn1.score.runs) cm.winner = cm.battingFirst.name;
      else                                           cm.winner = 'Tie';
      const saved = [cm, ...matches.filter(x=>x.id!==cm.id)];
      persistMatches(saved);
      setMatch(cm);
      setView('scorecard');
    }
  }

  const currentOver = inn.currentOver || [];

  return (
    <div className="gs-scoring">
      {/* ── Score Header ── */}
      <div className="gs-score-header">
        <div className="gs-score-teams">
          <span>
            {inningsNum===1?'1st':'2nd'} Inn · 🏏 {battingTeam.name}
            <span style={{ opacity:0.5 }}> vs </span>{bowlingTeam.name}
          </span>
          <div style={{ display:'flex', gap:6, alignItems:'center' }}>
            <button 
              onClick={() => setShowRulesModal(true)}
              style={{
                background: 'rgba(255,255,255,0.2)',
                color: '#fff',
                border: 'none',
                borderRadius: 99,
                padding: '3px 9px',
                fontSize: 11,
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 3,
                outline: 'none'
              }}
            >
              📋 Rules
            </button>
            <div className="gs-live-badge"><div className="gs-live-dot" /> LIVE</div>
          </div>
        </div>
        <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between' }}>
          <div>
            <div className="gs-big-score">
              {inn.score.runs}
              <span className="gs-big-score-sep">/</span>
              <span style={{ fontSize:48 }}>{inn.score.wickets}</span>
            </div>
            <div className="gs-score-meta">
              <span>Ov {overStr(inn.score.balls)}</span>
              <span style={{ opacity:0.4 }}>·</span>
              <span>CRR {crr(inn.score.runs, inn.score.balls)}</span>
              {inningsNum===2 && target && (
                <>
                  <span style={{ opacity:0.4 }}>·</span>
                  <span>Need {runsNeeded} in {ballsLeft}b</span>
                </>
              )}
            </div>
          </div>
          <div style={{ textAlign:'right' }}>
            <div style={{ fontSize:10, opacity:0.7, marginBottom:2 }}>Extras</div>
            <div style={{ fontSize:18, fontWeight:800 }}>{inn.score.extras}</div>
          </div>
        </div>
        <div className="gs-over-bar-track">
          <div className="gs-over-bar-fill" style={{ width:`${progress}%` }} />
        </div>
      </div>

      {/* Target bar for 2nd innings */}
      {inningsNum===2 && target && (
        <div className="gs-target-bar">
          <span>🎯 Target: {target}</span>
          <span>Need {runsNeeded} off {ballsLeft} balls · RRR {rrr(runsNeeded,ballsLeft)}</span>
        </div>
      )}

      {/* Batters */}
      <div className="gs-players-row">
        <div 
          className="gs-player-cell" 
          onClick={() => !inn.striker && setShowBatterPicker(true)}
          style={{ cursor: !inn.striker ? 'pointer' : 'default', background: !inn.striker ? '#fee2e2' : 'transparent', transition: 'background 0.2s', textAlign: 'center', flex: 1 }}
        >
          <div className="gs-player-role">🏏 Striker</div>
          <div className="gs-player-name" style={{ color:'#dc2626', fontWeight: !inn.striker ? 800 : 700 }}>
            {inn.striker ?? '💥 Tap to select'}*
          </div>
          {strikerStats && (
            <div style={{ fontSize: 13, fontWeight: 800, color: '#111', marginTop: 4 }}>
              {strikerStats.runs} <span style={{ fontWeight: 500, color: '#666', fontSize: 11 }}>({strikerStats.balls})</span>
            </div>
          )}
          {strikerStats && (
            <div style={{ fontSize: 10, color: '#777', marginTop: 2, display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
              <span>SR: {getSR(strikerStats.runs, strikerStats.balls)}</span>
              <span>·</span>
              <span>4s/6s: {strikerStats.fours}/{strikerStats.sixes}</span>
            </div>
          )}
          <div style={{ marginTop: 6, display: 'flex', justifyContent: 'center' }}>
            <AbilityTags player={getPlayer(battingTeam, inn.striker)} />
          </div>
        </div>
        <div className="gs-player-cell-div" />
        <div 
          className="gs-player-cell"
          style={{ textAlign: 'center', flex: 1 }}
        >
          <div className="gs-player-role">Non-Striker</div>
          <div className="gs-player-name" style={{ fontWeight: 700 }}>
            {inn.nonStriker??'—'}
          </div>
          {nonStrikerStats && (
            <div style={{ fontSize: 13, fontWeight: 800, color: '#111', marginTop: 4 }}>
              {nonStrikerStats.runs} <span style={{ fontWeight: 500, color: '#666', fontSize: 11 }}>({nonStrikerStats.balls})</span>
            </div>
          )}
          {nonStrikerStats && (
            <div style={{ fontSize: 10, color: '#777', marginTop: 2, display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
              <span>SR: {getSR(nonStrikerStats.runs, nonStrikerStats.balls)}</span>
              <span>·</span>
              <span>4s/6s: {nonStrikerStats.fours}/{nonStrikerStats.sixes}</span>
            </div>
          )}
          <div style={{ marginTop: 6, display: 'flex', justifyContent: 'center' }}>
            <AbilityTags player={getPlayer(battingTeam, inn.nonStriker)} />
          </div>
        </div>
      </div>
      <div style={{ padding:'8px 14px', borderBottom:'1px solid #e5e5e5', fontSize:12, color:'#666', display:'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <span 
          onClick={() => setShowBowlerPicker(true)} 
          style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontWeight: 600, color: '#dc2626' }}
          title="Tap to change bowler"
        >
          🎳 {inn.currentBowler} <span style={{ fontSize: 10, fontWeight: 'normal', color: '#999', textDecoration: 'underline' }}>(Change)</span>
        </span>
        {activeBowlerStats && (
          <span style={{ fontWeight: 700, color: '#111' }}>
            {activeBowlerStats.wickets}-{activeBowlerStats.runs} ({overStr(activeBowlerStats.balls)} ov) · M: {activeBowlerStats.maidens} · Econ: {getEcon(activeBowlerStats.runs, activeBowlerStats.balls)}
          </span>
        )}
        <span style={{ fontSize: 11, color: '#888' }}>📍 {m.location}</span>
      </div>

      {/* Ball log */}
      <div className="gs-ball-log">
        <span className="gs-ball-log-label">This over:</span>
        {currentOver.length===0
          ? <span style={{ fontSize:12, color:'#ccc' }}>—</span>
          : currentOver.map((b,i) => <div key={i} className={chipCls(b)}>{b.label}</div>)
        }
      </div>

      {/* Wicket / Next Batter Callout */}
      {!inn.striker && (
        <div style={{
          padding: '12px 14px',
          background: '#fee2e2',
          border: '1.5px solid #fca5a5',
          borderRadius: 12,
          margin: '10px 14px 0',
          textAlign: 'center',
          boxShadow: '0 2px 8px rgba(220,38,38,0.1)',
          zIndex: 10
        }}>
          <div style={{ color: '#b91c1c', fontWeight: 800, fontSize: 14, marginBottom: 4 }}>💥 Wicket! Next Batter Required</div>
          <div style={{ color: '#7f1d1d', fontSize: 12, marginBottom: 10 }}>Select the next batsman to resume scoring</div>
          <button className="gs-btn-red" style={{ padding: '8px 16px', fontSize: 13, borderRadius: 8, width: 'auto', display: 'inline-flex' }} onClick={() => setShowBatterPicker(true)}>
            🏏 Select Next Batter
          </button>
        </div>
      )}

      {/* Scoring Pad */}
      <div className="gs-scoring-pad" style={{ opacity: !inn.striker ? 0.35 : 1, pointerEvents: !inn.striker ? 'none' : 'auto', transition: 'opacity 0.2s' }}>
        <div className="gs-run-grid" style={{ gridTemplateColumns:'repeat(4,1fr)', gap:10 }}>
          <button className="gs-run-btn btn-0" onClick={()=>recordBall(0)}>•</button>
          <button id="btn-1" className="gs-run-btn btn-1" onClick={()=>recordBall(1)}>1</button>
          <button id="btn-2" className="gs-run-btn btn-2" onClick={()=>recordBall(2)}>2</button>
          <button id="btn-3" className="gs-run-btn btn-3" onClick={()=>recordBall(3)}>3</button>
        </div>
        <div className="gs-run-grid" style={{ gridTemplateColumns:'repeat(3,1fr)', gap:10 }}>
          <button id="btn-4"   className="gs-run-btn btn-4"   onClick={()=>recordBall(4)}>4</button>
          <button id="btn-6"   className="gs-run-btn btn-6"   onClick={()=>recordBall(6)}>6</button>
          <button id="btn-wkt" className="gs-run-btn btn-wkt" onClick={()=>recordBall(0,'W')}>W</button>
        </div>
        <div className="gs-run-grid" style={{ gridTemplateColumns:'repeat(4,1fr)', gap:8 }}>
          <button id="btn-nb" className="gs-run-btn btn-nb" style={{ fontSize:14 }}
            onClick={() => { setNbRunsSelected(0); setShowNBModal(true); }}>
            NB
          </button>
          <button id="btn-wd"  className="gs-run-btn btn-wd"  style={{ fontSize:14 }} onClick={()=>recordBall(0,'WD')}>WD</button>
          <button className="btn-undo" onClick={undo}
            disabled={!inn.history?.length}
            style={{ borderRadius:14, fontSize:12, opacity:inn.history?.length?1:0.35 }}>↩ Undo</button>
          <button className="gs-run-btn btn-0" style={{ fontSize:11 }} onClick={endInnings}>End ✓</button>
        </div>
      </div>

      {/* ── Free Hit Banner ── */}
      {isFreeHit && (
        <div style={{
          position:'fixed', top:0, left:0, right:0, zIndex:200,
          background:'linear-gradient(90deg,#f59e0b,#dc2626)',
          color:'#fff', textAlign:'center', padding:'8px 16px',
          fontWeight:800, fontSize:13, letterSpacing:1,
          maxWidth:440, margin:'0 auto',
        }}>
          ⚡ FREE HIT — Batter cannot be dismissed!
        </div>
      )}

      {/* ── NB Runs Modal ── */}
      {showNBModal && (
        <div className="gs-modal-overlay">
          <div className="gs-modal">
            <div className="gs-modal-handle" />
            <div className="gs-modal-title">⚡ No Ball</div>
            <div className="gs-modal-sub">
              Select runs scored <em>off the bat</em> on this delivery.
              NB penalty (1 run) is added automatically.
            </div>
            <div className="gs-run-grid" style={{ gridTemplateColumns:'repeat(3,1fr)', gap:10, marginBottom:16 }}>
              {[0,1,2,3,4,6].map(r => {
                const cls = r===4?'btn-4':r===6?'btn-6':r===0?'btn-0':'btn-1';
                const isSelected = nbRunsSelected === r;
                return (
                  <button key={r}
                    className={`gs-run-btn ${cls}`}
                    style={{ outline: isSelected?'3px solid #111':'none', transform:isSelected?'scale(0.93)':'scale(1)', fontSize:20 }}
                    onClick={() => setNbRunsSelected(r)}>
                    {r===0?'Dot':r}
                  </button>
                );
              })}
            </div>
            <div style={{ background:'#f8f8f8', borderRadius:10, padding:'10px 14px', marginBottom:14, fontSize:13, color:'#555' }}>
              Total runs: NB (1) + {nbRunsSelected} off bat = <strong style={{ color:'#dc2626' }}>{1+nbRunsSelected} runs</strong>
              <div style={{ fontSize:11, color:'#999', marginTop:3 }}>Ball does NOT count in the over</div>
              {match?.rules?.freeHit && <div style={{ fontSize:11, color:'#d97706', marginTop:3 }}>⚡ Next ball will be a FREE HIT</div>}
            </div>
            <div style={{ display:'flex', gap:10 }}>
              <button className="gs-btn-outline" style={{ flex:1 }} onClick={() => setShowNBModal(false)}>Cancel</button>
              <button className="gs-btn-red" style={{ flex:2 }}
                onClick={() => { recordBall(nbRunsSelected, 'NB'); setShowNBModal(false); }}>
                Confirm NB+{nbRunsSelected}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Bowler Picker Modal ── */}
      {showBowlerPicker && (
        <div className="gs-modal-overlay" onClick={e => e.target===e.currentTarget && setShowBowlerPicker(false)}>
          <div className="gs-modal">
            <div className="gs-modal-handle" />
            <div className="gs-modal-title">🎳 Select Bowler</div>
            <div className="gs-modal-sub">
              {bowlingTeam.name}
              {inn.lastCompletedBowler && <> · <span style={{ color:'#dc2626' }}>{inn.lastCompletedBowler}</span> bowled last over and cannot bowl consecutively</>}
            </div>
            <div className="gs-select-list">
              {bowlingTeam.players.filter(p => !isWicketKeeper(p)).map(p => {
                const isSame = p.name === inn.lastCompletedBowler;
                return (
                  <button key={p.name}
                    className="gs-select-item"
                    disabled={isSame}
                    style={{ opacity:isSame?0.35:1 }}
                    onClick={() => selectNextBowler(p.name)}>
                    <div>
                      <div style={{ fontWeight:700 }}>{p.name} {isSame && <span style={{ color:'#dc2626', fontSize:11 }}>(prev bowler)</span>}</div>
                      <AbilityTags player={p} />
                    </div>
                    <ChevronRight size={16} color="#999" />
                  </button>
                );
              })}
            </div>
            <div style={{ marginTop: 12 }}>
              <button className="gs-btn-outline" onClick={() => setShowBowlerPicker(false)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Batter Picker Modal ── */}
      {showBatterPicker && (
        <div className="gs-modal-overlay" onClick={e => e.target===e.currentTarget && null}>
          <div className="gs-modal" style={{ zIndex: 350 }}>
            <div className="gs-modal-handle" />
            <div className="gs-modal-title">🏏 Select Next Batter</div>
            <div className="gs-modal-sub">
              Select the next batter for {battingTeam.name}
            </div>
            <div className="gs-select-list">
              {battingTeam.players
                .filter(p => !(inn.battedPlayers || []).includes(p.name))
                .map(p => (
                  <button key={p.name}
                    className="gs-select-item"
                    onClick={() => selectNextBatter(p.name)}>
                    <div>
                      <div style={{ fontWeight:700 }}>{p.name}</div>
                      <AbilityTags player={p} />
                    </div>
                    <ChevronRight size={16} color="#999" />
                  </button>
                ))}
              {battingTeam.players.filter(p => !(inn.battedPlayers || []).includes(p.name)).length === 0 && (
                <div style={{ textAlign:'center', color:'#999', padding:'20px 0', fontSize:13 }}>
                  No more batters left!
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Rules Modal ── */}
      {showRulesModal && (
        <div className="gs-modal-overlay" onClick={() => setShowRulesModal(false)}>
          <div className="gs-modal" onClick={e => e.stopPropagation()} style={{ zIndex: 400 }}>
            <div className="gs-modal-handle" />
            <div className="gs-modal-title">📋 Match Rules & Instructions</div>
            <div className="gs-modal-sub">Playing conditions set for this match</div>
            
            <div style={{ display:'flex', flexDirection:'column', gap:8, marginBottom:20 }}>
              {[
                { label: "⚡ Free Hit after No Ball", val: m.rules?.freeHit ? "Enabled ✅" : "Disabled ❌ (NB is there, but no Free Hit)" },
                { label: "🚫 No LBW", val: m.rules?.noLBW ? "Enabled (Always ON) ✅" : "Disabled ❌" },
                { label: "🏥 Retired Hurt Allowed", val: m.rules?.retireHurt ? "Yes ✅" : "No ❌" },
                { label: "🔴 No Boundary off No Ball", val: m.rules?.noBoundaryNB ? "Yes (Penalty 1 run only) ⚠️" : "No (Normal boundary runs count) ✅" },
                { label: "✋ One Hand One Bounce Out", val: m.rules?.oneHandOneBounce ? "Yes ✅" : "No ❌" },
                { label: "🎳 Underarm Bowling Only", val: m.rules?.underarmOnly ? "Yes ✅" : "No ❌" },
              ].map(({ label, val }) => (
                <div key={label} style={{ display:'flex', justifyContent:'space-between', padding:'8px 0', borderBottom:'1px solid #f5f5f5', fontSize:13 }}>
                  <span style={{ color:'#666', fontWeight:600 }}>{label}</span>
                  <span style={{ fontWeight:700, color:'#111' }}>{val}</span>
                </div>
              ))}
            </div>

            {m.rules?.customText?.trim() && (
              <div style={{ background:'#f9fafb', border:'1px solid #e5e7eb', borderRadius:12, padding:12, marginBottom:20 }}>
                <div style={{ fontSize:11, fontWeight:700, color:'#6b7280', textTransform:'uppercase', marginBottom:4 }}>✍️ Custom Instructions</div>
                <div style={{ fontSize:13, color:'#374151', whiteSpace:'pre-wrap' }}>{m.rules.customText}</div>
              </div>
            )}

            <button className="gs-btn-red" onClick={() => setShowRulesModal(false)}>Close Reference</button>
          </div>
        </div>
      )}
    </div>
  );
}
