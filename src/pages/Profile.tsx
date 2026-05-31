import { useState } from 'react';
import '../styles/feed.css';
import { useNavigate } from 'react-router-dom';

type ProfileTab = 'videos' | 'liked' | 'stats';

interface Video {
  id: string;
  title: string;
  category: 'VOCAL' | 'DANCE' | 'RAP';
  likes: string;
  date: string;
  emoji: string;
  thumbType: 'vocal' | 'dance' | 'rap';
}

const MY_VIDEOS: Video[] = [
  {
    id: 'v1',
    title: 'Attention 커버',
    category: 'VOCAL',
    likes: '12.5k',
    date: '2025.01.15',
    emoji: '🎤',
    thumbType: 'vocal',
  },
  {
    id: 'v2',
    title: 'Rush Hour 댄스',
    category: 'DANCE',
    likes: '8.3k',
    date: '2025.01.08',
    emoji: '💃',
    thumbType: 'dance',
  },
  {
    id: 'v3',
    title: 'Starlight 발라드',
    category: 'VOCAL',
    likes: '5.1k',
    date: '2024.12.28',
    emoji: '🌟',
    thumbType: 'vocal',
  },
];

export default function Profile() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<ProfileTab>('videos');
  const [showStarModal, setShowStarModal] = useState(false);

  return (
    <div className="pf-screen pf-myvoice-screen">
      <div className="pf-myvoice-hero">
        <button
          onClick={() => {
            window.location.href = '/';
          }}
          style={{
            position: 'absolute',
            top: 16,
            right: 16,
            width: 34,
            height: 34,
            borderRadius: '50%',
            border: '1px solid rgba(255,255,255,0.2)',
            background: 'rgba(0,0,0,0.55)',
            color: '#fff',
            fontSize: 18,
            fontWeight: 800,
            cursor: 'pointer',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'auto',
          }}
        >
          ×
        </button>

        <div className="pf-avatar-wrap">
          <div className="pf-avatar">
            🇧🇷
            <div className="pf-avatar-edit">✏️</div>
          </div>

          <div className="pf-name">@KokoStar_Maria</div>
          <div className="pf-country">🇧🇷 BRAZIL · SAO PAULO</div>
          <div className="pf-koko-badge">⭐ KOKO PICK</div>
        </div>

        <div className="pf-myvoice-stats">
          {[
            { num: '8', label: 'VIDEOS' },
            { num: '12.5k', label: 'LIKES' },
            { num: '3.2k', label: 'FANS' },
          ].map((s) => (
            <div key={s.label} className="pf-myvoice-stat-item">
              <div className="pf-myvoice-stat-num">{s.num}</div>
              <div className="pf-myvoice-stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="pf-myvoice-card">
        <div className="pf-myvoice-card-eyebrow">✨ MY VOICE</div>
        <div className="pf-myvoice-card-title">Your story is building</div>
        <div className="pf-myvoice-card-text">
          업로드한 영상이 쌓이고 있고,
          <br />
          글로벌 팬들이 당신을 발견하고 있어요.
        </div>

        <button
          className="pf-myvoice-secondary-btn"
          onClick={() => setShowStarModal(true)}
        >
          View My Star Potential
        </button>
      </div>

      <div className="pf-tabs">
        {(['videos', 'liked', 'stats'] as ProfileTab[]).map((tabType) => (
          <button
            key={tabType}
            className={`pf-tab ${tab === tabType ? 'active' : ''}`}
            onClick={() => setTab(tabType)}
          >
            {tabType === 'videos'
              ? '🎬 내 영상'
              : tabType === 'liked'
              ? '❤️ 좋아요'
              : '📊 통계'}
          </button>
        ))}
      </div>

      {tab === 'videos' && (
        <div className="pf-video-list">
          {MY_VIDEOS.map((v) => (
            <div key={v.id} className="pf-video-item pf-myvoice-video-item">
              <div className={`pf-video-thumb pf-thumb-${v.thumbType}`}>
                {v.emoji}
                <div className="pf-play-overlay">
                  <div className="pf-play-circle">▶</div>
                </div>
              </div>

              <div className="pf-video-info">
                <div className="pf-video-top">
                  <div className="pf-video-title">{v.title}</div>
                  <div className="pf-video-date">{v.date}</div>
                </div>

                <div className="pf-video-meta">
                  <span
                    className={`pf-video-cat cat-${
                      v.category.toLowerCase()[0]
                    }`}
                  >
                    {v.category}
                  </span>
                  <span className="pf-video-votes">❤️ {v.likes} likes</span>
                </div>

                <div className="pf-video-bar">
                  <div
                    className="pf-video-fill"
                    style={{
                      width:
                        v.id === 'v1' ? '82%' : v.id === 'v2' ? '58%' : '36%',
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'liked' && (
        <div className="pf-empty">
          <div className="pf-empty-icon">❤️</div>
          <div className="pf-empty-text">좋아요한 영상이 없습니다</div>
        </div>
      )}

      {tab === 'stats' && (
        <div className="pf-empty">
          <div className="pf-empty-icon">📊</div>
          <div className="pf-empty-text">통계는 다음 단계에서 연결합니다</div>
        </div>
      )}
      {showStarModal && (
        <div
          onClick={() => setShowStarModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.78)',
            zIndex: 99999,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '20px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '420px',
              maxHeight: '88vh',
              overflowY: 'auto',
              borderRadius: '30px',
              padding: '24px',
              background: 'linear-gradient(180deg, #121224 0%, #1b1027 100%)',
              border: '1px solid rgba(255,255,255,0.08)',
              color: '#fff',
              position: 'relative',
              boxShadow: '0 20px 60px rgba(0,0,0,0.45)',
            }}
          >
            <button
              onClick={() => setShowStarModal(false)}
              style={{
                position: 'absolute',
                top: '14px',
                right: '14px',
                width: '38px',
                height: '38px',
                borderRadius: '999px',
                border: '1px solid rgba(255,255,255,0.12)',
                background: 'rgba(255,255,255,0.05)',
                color: '#fff',
                fontSize: '22px',
              }}
            >
              ×
            </button>

            <div
              style={{
                textAlign: 'center',
                marginBottom: '18px',
              }}
            >
              <div
                style={{
                  color: '#ffd76d',
                  fontSize: '14px',
                  letterSpacing: '2px',
                  marginBottom: '10px',
                }}
              >
                ✨ MY STAR POTENTIAL
              </div>

              <div
                style={{
                  fontSize: '28px',
                  fontWeight: 900,
                  lineHeight: 1.1,
                  marginBottom: '10px',
                }}
              >
                Your story
                <br />
                is building 🚀
              </div>

              <div
                style={{
                  opacity: 0.7,
                  fontSize: '14px',
                  lineHeight: 1.6,
                }}
              >
                당신의 KOKO 성장 리포트
              </div>
            </div>

            <div
              style={{
                borderRadius: '22px',
                padding: '18px',
                background: 'rgba(255,255,255,0.05)',
                marginBottom: '18px',
              }}
            >
              <div
                style={{
                  fontSize: '13px',
                  opacity: 0.7,
                  marginBottom: '10px',
                }}
              >
                KOKO STAR SCORE
              </div>

              <div
                style={{
                  fontSize: '52px',
                  fontWeight: 900,
                  color: '#ff4d8d',
                  marginBottom: '8px',
                }}
              >
                72
                <span
                  style={{
                    fontSize: '22px',
                    opacity: 0.7,
                  }}
                >
                  /100
                </span>
              </div>

              <div
                style={{
                  display: 'inline-block',
                  padding: '8px 16px',
                  borderRadius: '999px',
                  background: 'rgba(255,215,120,0.12)',
                  color: '#ffd76d',
                  fontWeight: 700,
                  fontSize: '14px',
                }}
              >
                Rising Creator ↗
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '12px',
                marginBottom: '18px',
              }}
            >
              {[
                ['조회수 증가', '2.4K'],
                ['좋아요 증가', '1.2K'],
                ['팬 증가', '320'],
                ['업로드 수', '8'],
              ].map((item) => (
                <div
                  key={item[0]}
                  style={{
                    borderRadius: '18px',
                    padding: '16px',
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.05)',
                  }}
                >
                  <div
                    style={{
                      fontSize: '12px',
                      opacity: 0.7,
                      marginBottom: '6px',
                    }}
                  >
                    {item[0]}
                  </div>

                  <div
                    style={{
                      fontSize: '28px',
                      fontWeight: 800,
                    }}
                  >
                    {item[1]}
                  </div>
                </div>
              ))}
            </div>

            <div
              style={{
                borderRadius: '22px',
                padding: '18px',
                background:
                  'linear-gradient(90deg, rgba(255,80,120,0.12), rgba(120,80,255,0.12))',
                border: '1px solid rgba(255,255,255,0.08)',
                marginBottom: '20px',
              }}
            >
              <div
                style={{
                  color: '#ffd76d',
                  fontWeight: 800,
                  marginBottom: '10px',
                }}
              >
                🔥 NEXT MISSION
              </div>

              <div
                style={{
                  lineHeight: 1.7,
                  fontSize: '14px',
                  opacity: 0.92,
                }}
              >
                • 이번 주 영상 1개 더 업로드하세요
                <br />
                • Brazil 팬들의 반응이 뜨거워요
                <br />• 같은 곡으로 한 번 더 도전해보세요
              </div>
            </div>

            <button
              onClick={() => setShowStarModal(false)}
              style={{
                width: '100%',
                height: '58px',
                borderRadius: '999px',
                border: 'none',
                background: '#ff2b54',
                color: '#fff',
                fontSize: '18px',
                fontWeight: 800,
              }}
            >
              ✨ 확인
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
