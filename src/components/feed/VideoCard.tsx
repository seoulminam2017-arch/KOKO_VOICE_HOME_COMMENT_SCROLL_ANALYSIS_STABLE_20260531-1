import { Heart, MessageCircle, Share2 } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import CommentSheet from '../CommentSheet';
import ShareSheet from '../ShareSheet';
import SubmitLoginModal from '../SubmitLoginModal';
import { useI18n } from '../../lib/i18n';
import { supabase } from '../../lib/supabase';
import DeleteVideoButton from './DeleteVideoButton';

interface Props {
  video: {
    id: string;
    userName: string;
    userCountry: string;
    userAvatar: string;
    songTitle: string;
    category: 'VOCAL' | 'DANCE' | 'RAP';
    type: 'STAGE' | 'PRACTICE';
    likes: number;
    comments: number;
    contractProgress: number;
    isKokoPick: boolean;
    isMV: boolean;
    videoUrl?: string;
    audioUrl?: string | null;
    isPhotoAudio?: boolean;
  };
  isActive: boolean;
  onSongClick?: () => void;
  onUIToggle?: (hidden: boolean) => void;
}

export default function VideoCard({ video, onSongClick, onUIToggle }: Props) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [liked, setLiked] = useState(false);
  const [likes, setLikes] = useState(video.likes);
  const [showVoteToast, setShowVoteToast] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [uiHidden, setUiHidden] = useState(false);
  const [muted, setMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showPlayIcon, setShowPlayIcon] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showChallengeModal, setShowChallengeModal] = useState(false);
  const [showManagerModal, setShowManagerModal] = useState(false);
  const [showManagerStep2, setShowManagerStep2] = useState(false);
  const [showManagerStep3, setShowManagerStep3] = useState(false);
  const [showRankingModal, setShowRankingModal] = useState(false);
  const [showJoinCountryModal, setShowJoinCountryModal] = useState(false);
  const [showMusicChartModal, setShowMusicChartModal] = useState(false);
  const [showProducerModal, setShowProducerModal] = useState(false);
  const [showAwardsModal, setShowAwardsModal] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const cardRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  const isPlayingRef = useRef(false);
  const touchStartY = useRef(0);
  const touchStartTime = useRef(0);
  const lastToggleTime = useRef(0);

  useEffect(() => {
    const cardElement = cardRef.current;
    if (!cardElement) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];

        if (!entry.isIntersecting) {
          if (videoRef.current) {
            videoRef.current.pause();
            videoRef.current.currentTime = 0;
          }

          if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current.currentTime = 0;
          }

          setIsPlaying(false);
          isPlayingRef.current = false;
        } else {
          if (!video.isPhotoAudio && videoRef.current) {
            videoRef.current.play().catch(() => {});
            setIsPlaying(true);
            isPlayingRef.current = true;
          } else {
            setIsPlaying(false);
            isPlayingRef.current = false;
          }
        }
      },
      { threshold: 0.6 }
    );

    observer.observe(cardElement);

    return () => observer.disconnect();
  }, [video.isPhotoAudio]);

  useEffect(() => {
    const checkVoteStatus = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setLiked(false);
        return;
      }

      const { data } = await supabase
        .from('votes')
        .select('id')
        .eq('user_id', user.id)
        .eq('video_id', video.id)
        .maybeSingle();

      setLiked(!!data);
    };

    const fetchVoteCount = async () => {
      const { data } = await supabase
        .from('videos')
        .select('vote_count')
        .eq('id', video.id)
        .maybeSingle();

      if (data) {
        setLikes(data.vote_count);
      }
    };

    checkVoteStatus();
    fetchVoteCount();
  }, [video.id]);

  const handleLike = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setShowLoginModal(true);
      return;
    }

    if (!video.id || !video.id.includes('-')) {
      return;
    }

    if (liked) {
      setLiked(false);
      setLikes((prev) => prev - 1);

      await supabase
        .from('votes')
        .delete()
        .eq('user_id', user.id)
        .eq('video_id', video.id);

      await supabase
        .from('videos')
        .update({ vote_count: Math.max(0, likes - 1) })
        .eq('id', video.id);
    } else {
      setLiked(true);
      setLikes((prev) => prev + 1);

      await supabase
        .from('votes')
        .insert({ user_id: user.id, video_id: video.id });

      await supabase
        .from('videos')
        .update({ vote_count: likes + 1 })
        .eq('id', video.id);
    }
  };

  const togglePlayPause = () => {
    const videoElement = videoRef.current;
    if (!videoElement) return;

    if (isPlayingRef.current) {
      videoElement.pause();
      setIsPlaying(false);
      isPlayingRef.current = false;
    } else {
      videoElement.play().catch(() => {});
      setIsPlaying(true);
      isPlayingRef.current = true;
    }

    setShowPlayIcon(true);
    setTimeout(() => setShowPlayIcon(false), 1000);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
    touchStartTime.current = Date.now();
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const deltaY = Math.abs(e.changedTouches[0].clientY - touchStartY.current);
    const deltaTime = Date.now() - touchStartTime.current;

    if (deltaY > 10) return;
    if (deltaTime > 500) return;
    if (
      showComments ||
      showShare ||
      showChallengeModal ||
      showManagerModal ||
      showManagerStep2 ||
      showManagerStep3
    )
      return;

    e.preventDefault();
    lastToggleTime.current = Date.now();

    const next = !uiHidden;
    setUiHidden(next);
    onUIToggle?.(next);
  };

  const handleClick = () => {
    if (Date.now() - lastToggleTime.current < 500) return;
    if (
      showComments ||
      showShare ||
      showChallengeModal ||
      showManagerModal ||
      showManagerStep2 ||
      showManagerStep3
    )
      return;

    const next = !uiHidden;
    setUiHidden(next);
    onUIToggle?.(next);
  };
  useEffect(() => {
    const checkAdmin = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      setIsAdmin(
        user?.email === 'seoulminam2017@gmail.com' ||
          user?.email === 'seoulminam2017+phone1@gmail.com' ||
          user?.email === 'seoulminam2017+test1@gmail.com'
      );
    };

    checkAdmin();
  }, []);
  const formatNum = (n: number) =>
    n >= 1000 ? (n / 1000).toFixed(1) + 'k' : String(n);

  const bgColors: Record<string, string> = {
    VOCAL: 'linear-gradient(160deg, #08081a 0%, #10082a 60%, #080810 100%)',
    DANCE: 'linear-gradient(160deg, #08081a 0%, #081828 60%, #080810 100%)',
    RAP: 'linear-gradient(160deg, #08081a 0%, #280808 60%, #080810 100%)',
  };

  const handleChallengeClick = (e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation();
    setShowChallengeModal(true);
  };

  const handleRecordWithKoko = () => {
    setShowChallengeModal(false);
    navigate('/mr');
  };

  const handleUploadFromGallery = () => {
    setShowChallengeModal(false);
    navigate('/upload');
  };

  return (
    <div
      ref={cardRef}
      className="video-card"
      onClick={handleClick}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {video.id.includes('-') && (
        <DeleteVideoButton
          videoId={video.id}
          onDeleted={() => window.location.reload()}
        />
      )}
      {video.videoUrl ? (
        <>
          {video.isPhotoAudio ? (
            <>
              <img
                src={video.videoUrl}
                className="video-bg"
                style={{
                  objectFit: 'cover',
                  width: '100%',
                  height: '100%',
                }}
              />
              <audio ref={audioRef} src={video.audioUrl || undefined} loop />
            </>
          ) : (
            <video
              ref={videoRef}
              className="video-bg"
              src={video.videoUrl}
              autoPlay
              loop
              muted={muted}
              playsInline
              style={{ objectFit: 'cover', width: '100%', height: '100%' }}
            />
          )}

          <button
            onClick={(e) => {
              e.stopPropagation();

              if (video.isPhotoAudio) {
                if (!audioRef.current) return;

                if (isPlaying) {
                  audioRef.current.pause();
                  setIsPlaying(false);
                } else {
                  audioRef.current.play();
                  setIsPlaying(true);
                }
              } else {
                setMuted(!muted);
              }
            }}
            onTouchEnd={(e) => e.stopPropagation()}
            style={{
              position: 'absolute',
              top: '80px',
              right: '15px',
              zIndex: 100,
              background: 'rgba(0,0,0,0.6)',
              border: 'none',
              borderRadius: '50%',
              width: '40px',
              height: '40px',
              fontSize: '18px',
              cursor: 'pointer',
              color: 'white',
            }}
          >
            {video.isPhotoAudio
              ? isPlaying
                ? '🔊'
                : '🔇'
              : muted
              ? '🔇'
              : '🔊'}
          </button>

          {showPlayIcon && (
            <div
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                zIndex: 90,
                background: 'rgba(0,0,0,0.7)',
                borderRadius: '50%',
                width: '80px',
                height: '80px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '40px',
                color: 'white',
                pointerEvents: 'none',
              }}
            >
              {isPlaying ? '⏸' : '▶'}
            </div>
          )}
        </>
      ) : (
        <div
          className="video-bg"
          style={{ background: bgColors[video.category] }}
        />
      )}
      {false && !uiHidden && (
        <div className="center-emblem">
          <div className="audition-circle">
            <span className="audition-circle-text">
              GLOBAL
              <br />
              K-POP
              <br />
              AUDITION
            </span>
          </div>
          {video.isMV && <div className="official-mv-tag">🎬 OFFICIAL MV</div>}
          {video.isMV && (
            <div
              className="official-mv-tag audition-song-tag"
              onClick={(e) => {
                e.stopPropagation();
                onSongClick?.();
              }}
              onTouchEnd={(e) => e.stopPropagation()}
            >
              🎵 AUDITION SONG
            </div>
          )}
        </div>
      )}
      {!uiHidden && (
        <div className="video-actions">
          <button
            className="action-btn"
            onClick={(e) => {
              e.stopPropagation();
              handleLike();
            }}
            onTouchEnd={(e) => e.stopPropagation()}
          >
            <Heart
              size={28}
              fill={liked ? '#ff2d55' : 'none'}
              color={liked ? '#ff2d55' : '#e8e8f0'}
            />
            <span>{formatNum(likes)}</span>
          </button>

          <button
            className="action-btn"
            onClick={(e) => {
              e.stopPropagation();
              setShowComments(true);
            }}
            onTouchEnd={(e) => e.stopPropagation()}
          >
            <MessageCircle size={28} color="#e8e8f0" />
            <span>{formatNum(video.comments)}</span>
          </button>

          <button
            className="action-btn"
            onClick={(e) => {
              e.stopPropagation();
              setShowShare(true);
            }}
            onTouchEnd={(e) => e.stopPropagation()}
          >
            <Share2 size={28} />
            <span>{t('common.share')}</span>
          </button>
        </div>
      )}
      {!uiHidden && (
        <div
          style={{
            position: 'absolute',
            bottom: '110px',
            left: '16px',
            zIndex: 150,
            color: 'white',
            maxWidth: '70%',
          }}
        >
          <div
            style={{
              color: '#fff',
              marginBottom: '6px',
              lineHeight: '1.2',
              textShadow: '0 1px 4px rgba(0,0,0,0.5)',
            }}
          >
            <div style={{ fontSize: '18px', fontWeight: 800 }}>
              GLOBAL MUSIC AUDITION
            </div>

            <div style={{ fontSize: '13px', opacity: 0.9 }}>
              Start with K-POP
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowRankingModal(true);
              }}
              onTouchEnd={(e) => e.stopPropagation()}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                marginTop: '8px',
                padding: '5px 12px',
                borderRadius: '999px',
                background: 'rgba(255,204,0,0.12)',
                border: '1px solid rgba(255,204,0,0.45)',
                color: '#ffffff',
                fontSize: '11px',
                fontWeight: 700,
                backdropFilter: 'blur(4px)',
                WebkitBackdropFilter: 'blur(4px)',
                cursor: 'pointer',
              }}
            >
              🌍 GLOBAL RANKING
            </button>
          </div>

          <div
            style={{
              color: '#ffffff',
              fontSize: '18px',
              fontWeight: 700,
              marginBottom: '4px',
              textShadow: '0 2px 6px rgba(0,0,0,0.6)',
            }}
          >
            🎵 {video.songTitle}
          </div>

          <div
            style={{
              color: '#ffcc00',
              fontSize: '13px',
              fontWeight: 700,
              marginBottom: '10px',
              textShadow: '0 2px 6px rgba(0,0,0,0.6)',
            }}
          >
            🔥 1.2K joined
          </div>

          <div
            style={{
              fontSize: '14px',
              fontWeight: 700,
              marginBottom: '14px',
              color: '#ffffff',
              textShadow: '0 2px 6px rgba(0,0,0,0.6)',
            }}
          >
            {video.userName}
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-start',
              marginBottom: '8px',
              marginRight: '10px',
            }}
          >
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowManagerModal(true);
              }}
              onTouchEnd={(e) => e.stopPropagation()}
              style={{
                background: 'rgba(255, 45, 85, 0.25)',
                color: '#ffffff',
                border: '1px solid rgba(255, 45, 85, 0.5)',
                borderRadius: '999px',
                padding: '6px 12px',
                fontSize: '12px',
                fontWeight: 600,
                backdropFilter: 'blur(6px)',
                WebkitBackdropFilter: 'blur(6px)',
                cursor: 'pointer',
              }}
            >
              My Manager
            </button>
          </div>

          <button
            onClick={handleChallengeClick}
            onTouchEnd={(e) => e.stopPropagation()}
            style={{
              background: '#ff2d55',
              color: '#ffffff',
              border: 'none',
              borderRadius: '999px',
              padding: '12px 22px',
              fontSize: '15px',
              fontWeight: 700,
              boxShadow: '0 4px 20px rgba(255, 45, 85, 0.35)',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            🎤 Challenge This Song
          </button>
        </div>
      )}
      <CommentSheet
        isOpen={showComments}
        onClose={() => setShowComments(false)}
        totalCount={formatNum(video.comments)}
        onVote={() => {
          setLiked(true);
          setLikes((prev) => prev + 1);
          setShowVoteToast(true);
          setTimeout(() => {
            setShowVoteToast(false);
          }, 1500);
          setShowComments(false);
        }}
      />
      <ShareSheet
        isOpen={showShare}
        onClose={() => setShowShare(false)}
        userName={video.userName}
        songTitle={video.songTitle}
        likes={formatNum(video.likes)}
        progress={video.contractProgress}
      />
      {showChallengeModal && (
        <div
          onClick={(e) => {
            e.stopPropagation();
            setShowChallengeModal(false);
          }}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9998,
            padding: '24px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            onTouchEnd={(e) => e.stopPropagation()}
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: '340px',
              borderRadius: '28px',
              background: 'rgba(28, 28, 38, 0.92)',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              boxShadow: '0 12px 40px rgba(0,0,0,0.35)',
              padding: '80px 18px 18px',
              color: '#fff',
            }}
          >
            <div
              onClick={() => setShowChallengeModal(false)}
              onTouchEnd={(e) => {
                e.stopPropagation();
                setShowChallengeModal(false);
              }}
              style={{
                position: 'absolute',
                top: '12px',
                right: '12px',
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                fontSize: '14px',
                opacity: 0.9,
              }}
            >
              ✕
            </div>

            <div
              style={{
                textAlign: 'center',
                fontSize: '28px',
                fontWeight: 800,
                marginBottom: '18px',
              }}
            >
              Choose your way
            </div>

            <div
              style={{
                borderTop: '1px solid rgba(255,255,255,0.08)',
                marginBottom: '16px',
              }}
            />

            <button
              onClick={handleRecordWithKoko}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                padding: '18px 16px',
                marginBottom: '12px',
                borderRadius: '20px',
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.1)',
                color: '#fff',
                cursor: 'pointer',
              }}
            >
              <span style={{ fontSize: '34px', lineHeight: 1 }}>🎤</span>
              <span style={{ textAlign: 'left' }}>
                <div style={{ fontSize: '16px', fontWeight: 800 }}>
                  Record with KOKO
                </div>
                <div style={{ fontSize: '13px', opacity: 0.75 }}>
                  Sing and record now
                </div>
              </span>
            </button>

            <button
              onClick={handleUploadFromGallery}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                padding: '18px 16px',
                marginBottom: '16px',
                borderRadius: '20px',
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.1)',
                color: '#fff',
                cursor: 'pointer',
              }}
            >
              <span style={{ fontSize: '34px', lineHeight: 1 }}>📁</span>
              <span style={{ textAlign: 'left' }}>
                <div style={{ fontSize: '16px', fontWeight: 800 }}>
                  Upload from Gallery
                </div>
                <div style={{ fontSize: '13px', opacity: 0.75 }}>
                  Select a saved video
                </div>
              </span>
            </button>

            <button
              onClick={() => setShowChallengeModal(false)}
              style={{
                width: '100%',
                padding: '16px',
                borderRadius: '18px',
                border: 'none',
                background: 'rgba(255,255,255,0.08)',
                color: '#fff',
                fontSize: '16px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
      {showManagerModal && (
        <div
          onClick={() => setShowManagerModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '24px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            onTouchEnd={(e) => e.stopPropagation()}
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: '340px',
              borderRadius: '28px',
              background: 'rgba(28, 28, 38, 0.95)',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              padding: '24px 18px',
              color: '#fff',
              textAlign: 'center',
            }}
          >
            <div
              onClick={() => setShowManagerModal(false)}
              onTouchEnd={(e) => {
                e.stopPropagation();
                setShowManagerModal(false);
              }}
              style={{
                position: 'absolute',
                top: '12px',
                right: '12px',
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                fontSize: '14px',
                opacity: 0.9,
              }}
            >
              ✕
            </div>

            <div
              style={{
                fontSize: '26px',
                fontWeight: 800,
                marginBottom: '10px',
              }}
            >
              My Manager
            </div>

            <div
              style={{ fontSize: '14px', opacity: 0.8, marginBottom: '20px' }}
            >
              Sing → Upload → Earn
            </div>

            <div
              style={{
                fontSize: '16px',
                fontWeight: 700,
                marginBottom: '20px',
              }}
            >
              You sing. I grow your audience.
            </div>

            <button
              onClick={() => {
                setShowManagerModal(false);
                setShowManagerStep2(true);
              }}
              style={{
                width: '100%',
                padding: '14px',
                borderRadius: '20px',
                border: 'none',
                background: '#ff2d55',
                color: '#fff',
                fontSize: '16px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Start
            </button>
          </div>
        </div>
      )}
      {showManagerStep2 && (
        <div
          onClick={() => setShowManagerStep2(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '24px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            onTouchEnd={(e) => e.stopPropagation()}
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: '340px',
              borderRadius: '28px',
              background: 'rgba(28, 28, 38, 0.95)',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              padding: '24px 18px',
              color: '#fff',
              textAlign: 'center',
            }}
          >
            {/* ✅ X 버튼 */}
            <div
              onClick={() => setShowManagerStep2(false)}
              onTouchEnd={(e) => {
                e.stopPropagation();
                setShowManagerStep2(false);
              }}
              style={{
                position: 'absolute',
                top: '12px',
                right: '12px',
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                fontSize: '14px',
                opacity: 0.9,
              }}
            >
              ✕
            </div>

            <div
              style={{
                fontSize: '24px',
                fontWeight: 800,
                marginBottom: '16px',
              }}
            >
              Your AI Manager
            </div>

            <div
              style={{
                fontSize: '16px',
                lineHeight: 1.7,
                marginBottom: '24px',
                opacity: 0.95,
              }}
            >
              <div>I know what works for you</div>
              <div>I choose the right track for you</div>
              <div>I help your video reach more people</div>
            </div>

            <button
              onClick={() => {
                setShowManagerStep2(false);
                setShowManagerStep3(true);
              }}
              style={{
                width: '100%',
                padding: '14px',
                borderRadius: '20px',
                border: 'none',
                background: '#ff2d55',
                color: '#fff',
                fontSize: '16px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Continue
            </button>
          </div>
        </div>
      )}
      {showManagerStep3 && (
        <div
          onClick={() => setShowManagerStep3(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '24px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            onTouchEnd={(e) => e.stopPropagation()}
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: '340px',
              borderRadius: '28px',
              background: 'rgba(28, 28, 38, 0.95)',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              padding: '24px 18px',
              color: '#fff',
              textAlign: 'center',
            }}
          >
            <div
              onClick={() => setShowManagerStep3(false)}
              onTouchEnd={(e) => {
                e.stopPropagation();
                setShowManagerStep3(false);
              }}
              style={{
                position: 'absolute',
                top: '12px',
                right: '12px',
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                fontSize: '14px',
                opacity: 0.9,
              }}
            >
              ✕
            </div>

            <div
              style={{
                fontSize: '24px',
                fontWeight: 800,
                marginBottom: '12px',
              }}
            >
              Let’s start
            </div>

            <div
              style={{
                fontSize: '13px',
                opacity: 0.7,
                marginBottom: '10px',
              }}
            >
              Your manager picked this track for you
            </div>

            <div
              style={{
                fontSize: '14px',
                opacity: 0.85,
                marginBottom: '18px',
              }}
            >
              Top Track · Trending Now
            </div>

            <div
              style={{
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '20px',
                padding: '16px',
                marginBottom: '22px',
                textAlign: 'left',
              }}
            >
              <div
                style={{
                  fontSize: '15px',
                  fontWeight: 700,
                  marginBottom: '8px',
                }}
              >
                🎵 KOKO Official Track 01
              </div>
              <div style={{ fontSize: '13px', opacity: 0.8 }}>
                🔥 1.2K joined
              </div>
            </div>

            <button
              onClick={() => {
                setShowManagerStep3(false);
                navigate('/mr');
              }}
              style={{
                width: '100%',
                padding: '14px',
                borderRadius: '20px',
                border: 'none',
                background: '#ff2d55',
                color: '#fff',
                fontSize: '16px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Start Recording
            </button>
          </div>
        </div>
      )}
      {showRankingModal && (
        <div
          onClick={() => setShowRankingModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.72)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '16px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            onTouchEnd={(e) => e.stopPropagation()}
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: '420px',
              maxHeight: '92vh',
              overflowY: 'auto',
              borderRadius: '28px',
              background:
                'linear-gradient(180deg, rgba(7,7,12,0.98) 0%, rgba(16,12,22,0.98) 100%)',
              border: '1px solid rgba(255,255,255,0.08)',
              boxShadow: '0 20px 60px rgba(0,0,0,0.45)',
              color: '#fff',
              padding: '20px 16px 18px',
            }}
          >
            <button
              onClick={() => setShowRankingModal(false)}
              onTouchEnd={(e) => {
                e.stopPropagation();
                setShowRankingModal(false);
              }}
              style={{
                position: 'absolute',
                top: '64px',
                right: '16px',
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                border: '1px solid rgba(255,255,255,0.2)',
                background: 'rgba(0,0,0,0.6)',
                color: '#ffffff',
                fontSize: '22px',
                fontWeight: 'bold',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 10000,
                cursor: 'pointer',
              }}
            >
              ✕
            </button>

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: 'rgba(255,45,85,0.16)',
                border: '1px solid rgba(255,45,85,0.32)',
                borderRadius: '999px',
                padding: '6px 10px',
                fontSize: '12px',
                fontWeight: 700,
                marginBottom: '14px',
              }}
            >
              <span
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: '#ff2d55',
                  display: 'inline-block',
                }}
              />
              LIVE · Updated every 10 min
            </div>

            <div style={{ marginBottom: '18px' }}>
              <div
                style={{
                  fontSize: '34px',
                  fontWeight: 900,
                  lineHeight: 1,
                  marginBottom: '8px',
                  letterSpacing: '-0.02em',
                }}
              >
                GLOBAL <span style={{ color: '#ff2d55' }}>RANKING</span>
              </div>

              <div
                style={{
                  fontSize: '13px',
                  opacity: 0.74,
                  marginBottom: '12px',
                }}
              >
                COUNTRIES COMPETE. STARS ARE BORN.
              </div>
              <div
                style={{
                  display: 'flex',
                  gap: '8px',
                  marginTop: '18px',
                  marginBottom: '18px',
                  overflowX: 'auto',
                  scrollbarWidth: 'none',
                  msOverflowStyle: 'none',
                }}
              >
                {[
                  { label: '🌍 COUNTRY', active: true },
                  { label: '🎵 MUSIC' },
                  { label: '🎧 PRODUCER' },
                  { label: '🏆 AWARDS' },
                ].map((tab) => (
                  <button
                    key={tab.label}
                    onClick={(e) => {
                      e.stopPropagation();

                      if (tab.label.includes('MUSIC')) {
                        setShowMusicChartModal(true);
                      }
                      if (tab.label.includes('PRODUCER')) {
                        setShowProducerModal(true);
                      }
                      if (tab.label.includes('AWARDS')) {
                        setShowAwardsModal(true);
                      }
                    }}
                    style={{
                      padding: '10px 16px',
                      borderRadius: '14px',
                      border: tab.active
                        ? '1px solid #ff3366'
                        : '1px solid rgba(255,255,255,0.08)',
                      background: tab.active
                        ? 'rgba(255,51,102,0.12)'
                        : 'rgba(255,255,255,0.04)',
                      color: tab.active ? '#ff3366' : '#ffffff',
                      fontSize: '13px',
                      fontWeight: 700,
                      whiteSpace: 'nowrap',
                      cursor: 'pointer',
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minWidth: '92px',
                  padding: '8px 12px',
                  borderRadius: '18px',
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  fontSize: '12px',
                  fontWeight: 700,
                  textAlign: 'center',
                }}
              >
                SEASON 1
                <br />
                DAY 7
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1.1fr 1fr',
                gap: '10px',
                alignItems: 'end',
                marginBottom: '18px',
              }}
            >
              <div
                style={{
                  borderRadius: '22px',
                  padding: '16px 10px',
                  minHeight: '188px',
                  background:
                    'linear-gradient(180deg, rgba(100,170,255,0.12) 0%, rgba(255,255,255,0.02) 100%)',
                  border: '1px solid rgba(180,220,255,0.24)',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '26px', marginBottom: '6px' }}>🥈</div>
                <div style={{ fontSize: '16px', fontWeight: 800 }}>BRAZIL</div>
                <div style={{ fontSize: '24px', margin: '8px 0 6px' }}>🇧🇷</div>
                <div style={{ fontSize: '24px', fontWeight: 900 }}>1.21M</div>
                <div
                  style={{ fontSize: '11px', opacity: 0.72, marginTop: '4px' }}
                >
                  TOTAL VOTES
                </div>
                <div
                  style={{ fontSize: '12px', marginTop: '12px', opacity: 0.9 }}
                >
                  LUNA · #1
                </div>
              </div>

              <div
                style={{
                  borderRadius: '22px',
                  padding: '18px 10px',
                  minHeight: '214px',
                  background:
                    'linear-gradient(180deg, rgba(255,215,90,0.18) 0%, rgba(255,255,255,0.03) 100%)',
                  border: '1px solid rgba(255,215,90,0.34)',
                  textAlign: 'center',
                  boxShadow: '0 0 30px rgba(255,200,60,0.18)',
                }}
              >
                <div style={{ fontSize: '30px', marginBottom: '6px' }}>🥇</div>
                <div style={{ fontSize: '17px', fontWeight: 900 }}>USA</div>
                <div style={{ fontSize: '28px', margin: '8px 0 6px' }}>🇺🇸</div>
                <div
                  style={{
                    fontSize: '28px',
                    fontWeight: 900,
                    color: '#ffd54a',
                  }}
                >
                  1.24M
                </div>
                <div
                  style={{ fontSize: '11px', opacity: 0.72, marginTop: '4px' }}
                >
                  TOTAL VOTES
                </div>
                <div
                  style={{ fontSize: '12px', marginTop: '12px', opacity: 0.92 }}
                >
                  JAKE · #1
                </div>
              </div>

              <div
                style={{
                  borderRadius: '22px',
                  padding: '16px 10px',
                  minHeight: '188px',
                  background:
                    'linear-gradient(180deg, rgba(255,140,80,0.14) 0%, rgba(255,255,255,0.02) 100%)',
                  border: '1px solid rgba(255,170,120,0.24)',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '26px', marginBottom: '6px' }}>🥉</div>
                <div style={{ fontSize: '16px', fontWeight: 800 }}>JAPAN</div>
                <div style={{ fontSize: '24px', margin: '8px 0 6px' }}>🇯🇵</div>
                <div
                  style={{
                    fontSize: '24px',
                    fontWeight: 900,
                    color: '#ffb26a',
                  }}
                >
                  980K
                </div>
                <div
                  style={{ fontSize: '11px', opacity: 0.72, marginTop: '4px' }}
                >
                  TOTAL VOTES
                </div>
                <div
                  style={{ fontSize: '12px', marginTop: '12px', opacity: 0.9 }}
                >
                  RINA · #1
                </div>
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1fr',
                gap: '10px',
                marginBottom: '18px',
              }}
            >
              <div
                style={{
                  borderRadius: '18px',
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.06)',
                  padding: '14px 10px',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '22px', marginBottom: '6px' }}>🌍</div>
                <div style={{ fontSize: '22px', fontWeight: 900 }}>2.4M</div>
                <div style={{ fontSize: '11px', opacity: 0.72 }}>
                  TOTAL VOTES
                </div>
              </div>

              <div
                style={{
                  borderRadius: '18px',
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.06)',
                  padding: '14px 10px',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '22px', marginBottom: '6px' }}>🎤</div>
                <div style={{ fontSize: '22px', fontWeight: 900 }}>120K</div>
                <div style={{ fontSize: '11px', opacity: 0.72 }}>
                  PARTICIPANTS
                </div>
              </div>

              <div
                style={{
                  borderRadius: '18px',
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.06)',
                  padding: '14px 10px',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '22px', marginBottom: '6px' }}>🏳️</div>
                <div style={{ fontSize: '22px', fontWeight: 900 }}>38</div>
                <div style={{ fontSize: '11px', opacity: 0.72 }}>COUNTRIES</div>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '10px',
              }}
            >
              <div style={{ fontSize: '22px', fontWeight: 900 }}>
                <span style={{ color: '#ff2d55' }}>ALL</span> COUNTRIES
              </div>
              <div style={{ fontSize: '12px', opacity: 0.7 }}>VIEW ALL</div>
            </div>

            <div
              style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
            >
              {[
                {
                  rank: 4,
                  flag: '🇰🇷',
                  country: 'KOREA',
                  rep: 'MINJI',
                  votes: '870K',
                },
                {
                  rank: 5,
                  flag: '🇹🇭',
                  country: 'THAILAND',
                  rep: 'BAM',
                  votes: '765K',
                },
                {
                  rank: 6,
                  flag: '🇮🇩',
                  country: 'INDONESIA',
                  rep: 'ARYA',
                  votes: '620K',
                },
                {
                  rank: 7,
                  flag: '🇲🇽',
                  country: 'MEXICO',
                  rep: 'SOFIA',
                  votes: '590K',
                },
                {
                  rank: 8,
                  flag: '🇵🇭',
                  country: 'PHILIPPINES',
                  rep: 'ALTHEA',
                  votes: '545K',
                },
              ].map((item) => (
                <div
                  key={item.rank}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                    borderRadius: '18px',
                    padding: '14px 12px',
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.06)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                    }}
                  >
                    <div
                      style={{
                        width: '24px',
                        fontSize: '18px',
                        fontWeight: 800,
                      }}
                    >
                      {item.rank}
                    </div>
                    <div style={{ fontSize: '24px' }}>{item.flag}</div>
                    <div>
                      <div style={{ fontSize: '18px', fontWeight: 800 }}>
                        {item.country}
                      </div>
                      <div style={{ fontSize: '12px', opacity: 0.72 }}>
                        #1 {item.rep}
                      </div>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '18px', fontWeight: 900 }}>
                      {item.votes}
                    </div>
                    <div style={{ fontSize: '11px', opacity: 0.7 }}>VOTES</div>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowRankingModal(false);
                setShowJoinCountryModal(true);
              }}
              onTouchEnd={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                marginTop: '18px',
                padding: '16px',
                borderRadius: '20px',
                border: 'none',
                background: 'linear-gradient(90deg, #ff2d55 0%, #ff4d6d 100%)',
                color: '#fff',
                fontSize: '18px',
                fontWeight: 800,
                boxShadow: '0 8px 28px rgba(255,45,85,0.3)',
                cursor: 'pointer',
              }}
            >
              🏆 JOIN YOUR COUNTRY
            </button>
          </div>
        </div>
      )}
      {showJoinCountryModal && (
        <div
          onClick={() => setShowJoinCountryModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '24px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '340px',
              borderRadius: '28px',
              background: 'rgba(20,20,28,0.96)',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              padding: '22px 18px',
              color: '#fff',
            }}
          >
            <div
              style={{
                fontSize: '28px',
                fontWeight: 800,
                marginBottom: '10px',
                textAlign: 'center',
              }}
            >
              Join Your Country
            </div>

            <div
              style={{
                fontSize: '13px',
                opacity: 0.75,
                marginBottom: '20px',
                textAlign: 'center',
              }}
            >
              Choose your national team
            </div>

            {[
              { flag: '🇰🇷', name: 'KOREA' },
              { flag: '🇺🇸', name: 'USA' },
              { flag: '🇯🇵', name: 'JAPAN' },
              { flag: '🇧🇷', name: 'BRAZIL' },
            ].map((country) => (
              <button
                key={country.name}
                onClick={() => {
                  setShowJoinCountryModal(false);
                }}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px',
                  padding: '16px',
                  marginBottom: '12px',
                  borderRadius: '18px',
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  color: '#fff',
                  fontSize: '16px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <span style={{ fontSize: '28px' }}>{country.flag}</span>
                {country.name}
              </button>
            ))}

            <button
              onClick={() => setShowJoinCountryModal(false)}
              style={{
                width: '100%',
                padding: '15px',
                borderRadius: '18px',
                border: 'none',
                background: 'rgba(255,255,255,0.08)',
                color: '#fff',
                fontSize: '16px',
                fontWeight: 700,
                marginTop: '8px',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
      {showMusicChartModal && (
        <div
          onClick={() => setShowMusicChartModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.72)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10000,
            padding: '16px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            onTouchEnd={(e) => e.stopPropagation()}
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: '380px',
              maxHeight: '88vh',
              overflowY: 'auto',
              marginTop: '80px',
              borderRadius: '28px',
              background:
                'linear-gradient(180deg, rgba(8,8,16,0.98) 0%, rgba(18,14,28,0.98) 100%)',
              border: '1px solid rgba(255,255,255,0.08)',
              boxShadow: '0 20px 60px rgba(0,0,0,0.45)',
              color: '#fff',
              padding: '22px 16px 18px',
            }}
          >
            <button
              onClick={() => setShowMusicChartModal(false)}
              style={{
                position: 'absolute',
                top: '28px',
                right: '20px',
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                border: '1px solid rgba(255,255,255,0.18)',
                background: 'rgba(255,255,255,0.08)',
                color: '#fff',
                fontSize: '18px',
                fontWeight: 800,
                cursor: 'pointer',
                zIndex: 10001,
              }}
            >
              ✕
            </button>

            <div style={{ marginBottom: '18px' }}>
              <div
                style={{
                  fontSize: '24px',
                  fontWeight: 900,
                  lineHeight: 1.15,
                  marginBottom: '6px',
                }}
              >
                KOKO <span style={{ color: '#ff2d55' }}>AI MUSIC CHART</span>
              </div>

              <div style={{ fontSize: '13px', opacity: 0.75 }}>
                AI가 만든 음악, 전 세계가 함께 듣는 차트 🌍
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                gap: '8px',
                marginBottom: '18px',
                overflowX: 'auto',
                scrollbarWidth: 'none',
                msOverflowStyle: 'none',
              }}
            >
              {['WEEKLY', 'MONTHLY', 'COUNTRY', 'PRODUCER'].map(
                (item, index) => (
                  <div
                    key={item}
                    style={{
                      padding: '9px 14px',
                      borderRadius: '999px',
                      background:
                        index === 0 ? '#ff2d55' : 'rgba(255,255,255,0.06)',
                      border:
                        index === 0
                          ? '1px solid rgba(255,45,85,0.8)'
                          : '1px solid rgba(255,255,255,0.08)',
                      fontSize: '12px',
                      fontWeight: 800,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {item}
                  </div>
                )
              )}
            </div>

            <div
              style={{
                fontSize: '12px',
                opacity: 0.7,
                marginBottom: '14px',
              }}
            >
              집계 기준: 홈 화면 ❤️ 하트 수 기준
            </div>

            {[
              {
                rank: 1,
                title: 'Attention',
                artist: 'JAKE',
                likes: '128K',
                badge: '🥇',
              },
              {
                rank: 2,
                title: 'Dream Again',
                artist: 'LUNA',
                likes: '112K',
                badge: '🥈',
              },
              {
                rank: 3,
                title: 'Starlight',
                artist: 'RINA',
                likes: '98K',
                badge: '🥉',
              },
              {
                rank: 4,
                title: 'Tomorrow',
                artist: 'MINJI',
                likes: '87K',
                badge: '4',
              },
              {
                rank: 5,
                title: 'Echo',
                artist: 'BAM',
                likes: '76K',
                badge: '5',
              },
            ].map((song) => (
              <div
                key={song.rank}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '13px 12px',
                  marginBottom: '10px',
                  borderRadius: '16px',
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.07)',
                }}
              >
                <div
                  style={{
                    width: '34px',
                    textAlign: 'center',
                    fontSize: song.rank <= 3 ? '22px' : '16px',
                    fontWeight: 900,
                  }}
                >
                  {song.badge}
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '16px', fontWeight: 800 }}>
                    {song.title}
                  </div>
                  <div style={{ fontSize: '12px', opacity: 0.7 }}>
                    {song.artist}
                  </div>
                </div>

                <div
                  style={{
                    color: '#ff5a7a',
                    fontSize: '14px',
                    fontWeight: 800,
                  }}
                >
                  ❤️ {song.likes}
                </div>
              </div>
            ))}

            <div
              style={{
                marginTop: '16px',
                padding: '14px',
                borderRadius: '18px',
                background: 'rgba(255,45,85,0.12)',
                border: '1px solid rgba(255,45,85,0.22)',
                fontSize: '13px',
                lineHeight: 1.5,
                color: '#fff',
              }}
            >
              🏆 이 차트 데이터는 WORLD AI MUSIC AWARDS 후보 선정에 사용됩니다.
            </div>
          </div>
        </div>
      )}
      {showProducerModal && (
        <div
          onClick={() => setShowProducerModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.72)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10000,
            padding: '16px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            onTouchEnd={(e) => e.stopPropagation()}
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: '380px',
              maxHeight: '88vh',
              overflowY: 'auto',
              marginTop: '80px',
              borderRadius: '28px',
              background:
                'linear-gradient(180deg, rgba(8,8,16,0.98) 0%, rgba(18,14,28,0.98) 100%)',
              border: '1px solid rgba(255,255,255,0.08)',
              boxShadow: '0 20px 60px rgba(0,0,0,0.45)',
              color: '#fff',
              padding: '22px 16px 18px',
            }}
          >
            <button
              onClick={() => setShowProducerModal(false)}
              style={{
                position: 'absolute',
                top: '28px',
                right: '20px',
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                border: '1px solid rgba(255,255,255,0.18)',
                background: 'rgba(255,255,255,0.08)',
                color: '#fff',
                fontSize: '18px',
                fontWeight: 800,
                cursor: 'pointer',
                zIndex: 10001,
              }}
            >
              ✕
            </button>

            <div style={{ marginBottom: '18px' }}>
              <div
                style={{
                  fontSize: '24px',
                  fontWeight: 900,
                  lineHeight: 1.15,
                  marginBottom: '6px',
                }}
              >
                AI <span style={{ color: '#57ff8f' }}>PRODUCER RANKING</span>
              </div>

              <div style={{ fontSize: '13px', opacity: 0.75 }}>
                글로벌 AI 음악 프로듀서 랭킹 🌍
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                gap: '8px',
                marginBottom: '18px',
                overflowX: 'auto',
                scrollbarWidth: 'none',
                msOverflowStyle: 'none',
              }}
            >
              {['WEEKLY', 'MONTHLY', 'ALL TIME'].map((item, index) => (
                <div
                  key={item}
                  style={{
                    padding: '9px 14px',
                    borderRadius: '999px',
                    background:
                      index === 0 ? '#57ff8f' : 'rgba(255,255,255,0.06)',
                    border:
                      index === 0
                        ? '1px solid rgba(87,255,143,0.8)'
                        : '1px solid rgba(255,255,255,0.08)',
                    color: index === 0 ? '#000' : '#fff',
                    fontSize: '12px',
                    fontWeight: 800,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {item}
                </div>
              ))}
            </div>

            {[
              {
                rank: 1,
                name: 'BeatMaker_J',
                country: 'BRAZIL',
                likes: '18.4K',
                badge: '🥇',
              },
              {
                rank: 2,
                name: 'SoundWizard',
                country: 'USA',
                likes: '15.2K',
                badge: '🥈',
              },
              {
                rank: 3,
                name: 'NeoBeat',
                country: 'JAPAN',
                likes: '12.9K',
                badge: '🥉',
              },
              {
                rank: 4,
                name: 'DreamFactory',
                country: 'KOREA',
                likes: '9.8K',
                badge: '4',
              },
              {
                rank: 5,
                name: 'AI_rin',
                country: 'FRANCE',
                likes: '8.7K',
                badge: '5',
              },
            ].map((producer) => (
              <div
                key={producer.rank}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '13px 12px',
                  marginBottom: '10px',
                  borderRadius: '16px',
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.07)',
                }}
              >
                <div
                  style={{
                    width: '34px',
                    textAlign: 'center',
                    fontSize: producer.rank <= 3 ? '22px' : '16px',
                    fontWeight: 900,
                  }}
                >
                  {producer.badge}
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '16px', fontWeight: 800 }}>
                    {producer.name}
                  </div>

                  <div style={{ fontSize: '12px', opacity: 0.7 }}>
                    {producer.country}
                  </div>
                </div>

                <div
                  style={{
                    color: '#57ff8f',
                    fontSize: '14px',
                    fontWeight: 800,
                  }}
                >
                  ❤️ {producer.likes}
                </div>
              </div>
            ))}

            <div
              style={{
                marginTop: '16px',
                padding: '14px',
                borderRadius: '18px',
                background: 'rgba(87,255,143,0.12)',
                border: '1px solid rgba(87,255,143,0.22)',
                fontSize: '13px',
                lineHeight: 1.5,
                color: '#fff',
              }}
            >
              🎧 상위 프로듀서는 WORLD AI MUSIC AWARDS 후보로 연결됩니다.
            </div>
          </div>
        </div>
      )}
      {showAwardsModal && (
        <div
          onClick={() => setShowAwardsModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.82)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10000,
            padding: '16px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            onTouchEnd={(e) => e.stopPropagation()}
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: '390px',
              maxHeight: '88vh',
              overflowY: 'auto',
              marginTop: '80px',
              borderRadius: '30px',
              background:
                'linear-gradient(180deg, rgba(6,6,10,0.98) 0%, rgba(18,12,4,0.98) 100%)',
              border: '1px solid rgba(255,215,120,0.15)',
              boxShadow: '0 20px 70px rgba(0,0,0,0.6)',
              color: '#fff',
              padding: '24px 18px 22px',
            }}
          >
            <button
              onClick={() => setShowAwardsModal(false)}
              style={{
                position: 'absolute',
                top: '28px',
                right: '20px',
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                border: '1px solid rgba(255,255,255,0.18)',
                background: 'rgba(255,255,255,0.08)',
                color: '#fff',
                fontSize: '18px',
                fontWeight: 800,
                cursor: 'pointer',
                zIndex: 10001,
              }}
            >
              ✕
            </button>

            <div
              style={{
                textAlign: 'center',
                marginBottom: '28px',
                marginTop: '12px',
              }}
            >
              <div
                style={{
                  fontSize: '54px',
                  lineHeight: 1,
                  fontWeight: 900,
                  color: '#d4af37',
                  letterSpacing: '-2px',
                  textShadow: '0 4px 18px rgba(212,175,55,0.35)',
                  marginBottom: '8px',
                }}
              >
                2026
              </div>

              <div
                style={{
                  fontSize: '42px',
                  lineHeight: 1.02,
                  fontWeight: 900,
                  color: '#d4af37',
                  textTransform: 'uppercase',
                  letterSpacing: '-1.5px',
                  textShadow: '0 4px 18px rgba(212,175,55,0.35)',
                  marginBottom: '18px',
                }}
              >
                WORLD AI MUSIC
                <br />
                AWARDS
              </div>

              <div
                style={{
                  fontSize: '16px',
                  color: '#f3f3f3',
                  opacity: 0.92,
                  lineHeight: 1.5,
                  marginBottom: '14px',
                  fontWeight: 500,
                }}
              >
                AI 음악 창작자들을 위한 첫 번째 글로벌 무대
              </div>

              <div
                style={{
                  display: 'inline-block',
                  padding: '10px 18px',
                  borderRadius: '999px',
                  border: '1px solid rgba(212,175,55,0.35)',
                  background: 'rgba(212,175,55,0.08)',
                  color: '#f6d36a',
                  fontSize: '13px',
                  fontWeight: 700,
                  letterSpacing: '1px',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.35)',
                }}
              >
                OFFICIAL KOKO AWARDS • SEASON 1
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
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '14px',
                  justifyContent: 'center',
                }}
              >
                {[
                  {
                    icon: '🎵',
                    title: 'SONG OF\nTHE YEAR',
                  },
                  {
                    icon: '👑',
                    title: 'PRODUCER OF\nTHE YEAR',
                  },
                  {
                    icon: '⭐',
                    title: 'GLOBAL\nRISING STAR',
                  },
                  {
                    icon: '🌍',
                    title: 'BEST AI\nVOCAL',
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(28,20,8,0.95) 0%, rgba(10,10,10,0.96) 100%)',
                      border: '1px solid rgba(212,175,55,0.22)',
                      borderRadius: '22px',
                      padding: '18px 10px',
                      textAlign: 'center',
                      boxShadow: '0 10px 30px rgba(0,0,0,0.35)',
                    }}
                  >
                    <div
                      style={{
                        fontSize: '30px',
                        marginBottom: '14px',
                      }}
                    >
                      {item.icon}
                    </div>

                    <div
                      style={{
                        fontSize: '15px',
                        lineHeight: 1.35,
                        fontWeight: 800,
                        color: '#f3d37a',
                        whiteSpace: 'pre-line',
                        letterSpacing: '-0.3px',
                      }}
                    >
                      {item.title}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div
              style={{
                marginBottom: '14px',
                fontSize: '14px',
                fontWeight: 800,
                color: '#ffd76d',
              }}
            >
              🏆 2026 TOP NOMINEES
            </div>

            {[
              {
                rank: 1,
                title: 'Eternal Dream',
                artist: 'LUMINA',
                likes: '32.4K',
              },
              {
                rank: 2,
                title: 'Beyond the Horizon',
                artist: 'STELLAR',
                likes: '28.7K',
              },
              {
                rank: 3,
                title: 'Memories of AI',
                artist: 'KARMA',
                likes: '21.3K',
              },
            ].map((item) => (
              <div
                key={item.rank}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '14px 12px',
                  marginBottom: '10px',
                  borderRadius: '18px',
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.06)',
                }}
              >
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '18px',
                    fontWeight: 900,
                    color: item.rank === 1 ? '#111' : '#fff',
                    background:
                      item.rank === 1
                        ? 'linear-gradient(180deg, #ffd76d 0%, #b8860b 100%)'
                        : item.rank === 2
                        ? 'linear-gradient(180deg, #d9d9d9 0%, #777 100%)'
                        : 'linear-gradient(180deg, #cd7f32 0%, #7a3f12 100%)',
                    boxShadow: '0 4px 14px rgba(0,0,0,0.35)',
                  }}
                >
                  {item.rank}
                </div>

                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontSize: '16px',
                      fontWeight: 800,
                    }}
                  >
                    {item.title}
                  </div>

                  <div
                    style={{
                      fontSize: '12px',
                      opacity: 0.72,
                    }}
                  >
                    {item.artist}
                  </div>
                </div>

                <div
                  style={{
                    color: '#ff4d7a',
                    fontWeight: 800,
                    fontSize: '14px',
                  }}
                >
                  ❤️ {item.likes}
                </div>
              </div>
            ))}
            <div
              style={{
                marginTop: '22px',
                marginBottom: '24px',
                padding: '18px',
                borderRadius: '22px',
                background:
                  'linear-gradient(180deg, rgba(10,18,30,0.95) 0%, rgba(6,10,18,0.96) 100%)',
                border: '1px solid rgba(80,140,255,0.18)',
                boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
              }}
            >
              <div
                style={{
                  fontSize: '15px',
                  fontWeight: 800,
                  color: '#7cb8ff',
                  marginBottom: '16px',
                  letterSpacing: '0.5px',
                }}
              >
                🌍 LIVE GLOBAL VOTING
              </div>

              {[
                '🇧🇷 Brazil +12%',
                '🇯🇵 Japan rising fast',
                '🇺🇸 USA producer battle',
                '🇰🇷 Korea fan votes increasing',
              ].map((item) => (
                <div
                  key={item}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 0',
                    borderBottom: '1px solid rgba(255,255,255,0.06)',
                    fontSize: '14px',
                    color: '#f3f3f3',
                    fontWeight: 500,
                  }}
                >
                  <span>{item}</span>

                  <span
                    style={{
                      color: '#4dff9c',
                      fontWeight: 700,
                      fontSize: '13px',
                    }}
                  >
                    LIVE
                  </span>
                </div>
              ))}
            </div>
            <div
              style={{
                marginTop: '16px',
                padding: '16px',
                borderRadius: '20px',
                background: 'rgba(255,215,120,0.08)',
                border: '1px solid rgba(255,215,120,0.15)',
                lineHeight: 1.6,
                fontSize: '13px',
                color: '#fff',
              }}
            >
              <div
                style={{
                  marginTop: '20px',
                  marginBottom: '20px',
                  padding: '22px',
                  borderRadius: '24px',
                  background:
                    'linear-gradient(180deg, rgba(40,20,0,0.95) 0%, rgba(12,8,2,0.98) 100%)',
                  border: '1px solid rgba(255,215,120,0.22)',
                  boxShadow: '0 10px 28px rgba(0,0,0,0.4)',
                  textAlign: 'center',
                }}
              >
                <div
                  style={{
                    fontSize: '16px',
                    fontWeight: 900,
                    color: '#ffd76d',
                    marginBottom: '10px',
                    letterSpacing: '1px',
                  }}
                >
                  🏆 FINAL STAGE
                </div>

                <div
                  style={{
                    fontSize: '28px',
                    fontWeight: 900,
                    color: '#fff',
                    marginBottom: '10px',
                    lineHeight: 1.1,
                  }}
                >
                  DECEMBER 2026
                </div>

                <div
                  style={{
                    fontSize: '14px',
                    color: '#f3f3f3',
                    opacity: 0.85,
                    marginBottom: '18px',
                    lineHeight: 1.5,
                  }}
                >
                  LIVE from Seoul
                  <br />
                  Global AI Music Finale
                </div>

                <div
                  style={{
                    display: 'inline-block',
                    padding: '10px 18px',
                    borderRadius: '999px',
                    background: 'rgba(255,215,120,0.12)',
                    border: '1px solid rgba(255,215,120,0.24)',
                    color: '#ffd76d',
                    fontWeight: 800,
                    fontSize: '13px',
                    letterSpacing: '0.5px',
                  }}
                >
                  ⏳ 12 DAYS LEFT
                </div>
              </div>
              ✨ KOKO는 AI 음악 창작자들의 새로운 글로벌 무대를 만들어갑니다.
            </div>
          </div>
        </div>
      )}
      <SubmitLoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onLoginSuccess={() => {
          setShowLoginModal(false);
        }}
      />
    </div>
  );
}
