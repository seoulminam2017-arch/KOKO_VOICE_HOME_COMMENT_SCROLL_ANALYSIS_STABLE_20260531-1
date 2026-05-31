import React, { useState } from 'react';
import { signInWithGoogle, signInWithEmail } from '../lib/auth';

interface SubmitLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess?: () => void;
}

export default function SubmitLoginModal({
  isOpen,
  onClose,
  onLoginSuccess,
}: SubmitLoginModalProps) {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');

  if (!isOpen) return null;

  const handleGoogleLogin = async () => {
    try {
      setLoading(true);

      onClose();

      await signInWithGoogle();

      onLoginSuccess?.();
    } catch (error) {
      console.error('Google login failed:', error);
      alert('Google login failed. Please try again.');
      setLoading(false);
    }
  };

  const handleEmailLogin = async () => {
    if (!email) {
      alert('이메일을 입력해주세요');
      return;
    }

    const password = '123456';

    try {
      setLoading(true);
      await signInWithEmail(email, password);
      onLoginSuccess?.();
    } catch (error) {
      console.error('Email login failed:', error);
      alert(
        `이메일 로그인 실패\n\n${
          error instanceof Error
            ? error.message
            : '비밀번호 또는 계정을 확인해주세요.'
        }`
      );
      setLoading(false);
    }
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.72)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 99999,
        padding: '24px',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '360px',
          borderRadius: '28px',
          background:
            'linear-gradient(180deg, rgba(18,18,28,0.96) 0%, rgba(24,24,38,0.96) 100%)',
          border: '1px solid rgba(255,255,255,0.12)',
          boxShadow: '0 18px 48px rgba(0,0,0,0.38)',
          padding: '24px 20px 18px',
          color: '#ffffff',
          position: 'relative',
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
        }}
      >
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (!loading) onClose();
          }}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (!loading) onClose();
          }}
          disabled={loading}
          style={{
            position: 'absolute',
            top: '14px',
            right: '14px',
            width: '36px',
            height: '36px',
            borderRadius: '999px',
            border: '1px solid rgba(255,255,255,0.14)',
            background: 'rgba(255,255,255,0.04)',
            color: '#fff',
            fontSize: '22px',
            lineHeight: 1,
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.6 : 1,
          }}
        >
          ×
        </button>

        <div
          style={{
            fontSize: '18px',
            fontWeight: 800,
            textAlign: 'center',
            marginTop: '10px',
            marginBottom: '14px',
          }}
        >
          Please Log In
        </div>

        <div
          style={{
            fontSize: '14px',
            lineHeight: 1.7,
            color: 'rgba(255,255,255,0.76)',
            textAlign: 'center',
            marginBottom: '22px',
          }}
        >
          로그인 후 오디션을 업로드할 수 있습니다.
          <br />
          계속하려면 로그인 해주세요.
        </div>

        <button
          type="button"
          onPointerDown={(e) => {
            e.stopPropagation();
            if (!loading) {
              handleGoogleLogin();
            }
          }}
          onClick={(e) => {
            e.stopPropagation();
            if (!loading) {
              handleGoogleLogin();
            }
          }}
          disabled={loading}
          style={{
            width: '100%',
            height: '52px',
            borderRadius: '18px',
            border: 'none',
            background: '#ff2b54',
            color: '#ffffff',
            fontSize: '18px',
            fontWeight: 800,
            cursor: loading ? 'not-allowed' : 'pointer',
            marginBottom: '12px',
          }}
        >
          {loading ? 'Connecting...' : 'Continue with Google'}
        </button>

        <input
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onClick={(e) => e.stopPropagation()}
          disabled={loading}
          style={{
            width: '100%',
            height: '48px',
            borderRadius: '14px',
            border: '1px solid rgba(255,255,255,0.2)',
            background: 'rgba(255,255,255,0.05)',
            color: '#fff',
            padding: '0 12px',
            marginBottom: '10px',
            fontSize: '15px',
            outline: 'none',
            boxSizing: 'border-box',
          }}
        />

        <button
          type="button"
          onClick={handleEmailLogin}
          disabled={loading}
          style={{
            width: '100%',
            height: '48px',
            borderRadius: '14px',
            border: 'none',
            background: '#3b82f6',
            color: '#fff',
            fontSize: '16px',
            fontWeight: 700,
            marginBottom: '12px',
            cursor: loading ? 'not-allowed' : 'pointer',
          }}
        >
          Continue with Email
        </button>

        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (!loading) onClose();
          }}
          disabled={loading}
          style={{
            width: '100%',
            height: '50px',
            borderRadius: '18px',
            border: '1px solid rgba(255,255,255,0.12)',
            background: 'rgba(255,255,255,0.04)',
            color: '#ffffff',
            fontSize: '17px',
            fontWeight: 700,
            cursor: loading ? 'not-allowed' : 'pointer',
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
