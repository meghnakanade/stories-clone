import { useState, useEffect, useRef } from "react";
import styled, { keyframes } from "styled-components";
import type { Story } from "../types";
import { ProgressBar } from "./ProgressBar";

const spin = keyframes`
  to {
    transform: rotate(360deg);
  }
`;

const StoryViewerContainer = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: #000;
  z-index: 1000;
  touch-action: pan-y;
  overflow: hidden;
  user-select: none;
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
`;

const StoryProgressContainer = styled.div`
  padding: 8px 8px 0;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 10;
`;

const StoryContent = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
`;

const StoryImage = styled.img<{ $loaded: boolean }>`
  width: 100vw;
  height: 100vh;
  object-fit: cover;
  object-position: center;
  opacity: ${(props) => (props.$loaded ? 1 : 0)};
  transition: opacity 0.4s ease-in-out;
  position: absolute;
  top: 0;
  left: 0;
`;

const StoryLoading = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  color: white;
  z-index: 5;
`;

const LoadingSpinner = styled.div`
  width: 40px;
  height: 40px;
  border: 4px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: ${spin} 1s linear infinite;
  margin: 0 auto 16px;
`;

const LoadingText = styled.div`
  font-size: 16px;
  color: rgba(255, 255, 255, 0.9);
`;

const StoryError = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  color: white;
  z-index: 5;
`;

const ErrorIcon = styled.div`
  font-size: 48px;
  margin-bottom: 12px;
`;

const ErrorText = styled.div`
  font-size: 16px;
  margin-bottom: 16px;
  color: rgba(255, 255, 255, 0.9);
`;

const RetryButton = styled.button`
  margin-top: 16px;
  padding: 12px 24px;
  background: white;
  color: #667eea;
  border: none;
  border-radius: 24px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  touch-action: manipulation;
  min-width: 44px;
  min-height: 44px;

  &:active {
    transform: scale(0.95);
  }
`;

const StoryNavLeft = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  width: 50%;
  z-index: 15;
  touch-action: manipulation;
  cursor: pointer;
`;

const StoryNavRight = styled.div`
  position: absolute;
  top: 0;
  right: 0;
  height: 100%;
  width: 50%;
  z-index: 15;
  touch-action: manipulation;
  cursor: pointer;
`;

const CloseButton = styled.button`
  position: absolute;
  top: 16px;
  right: 16px;
  width: 36px;
  height: 36px;
  background: rgba(0, 0, 0, 0.5);
  border: none;
  border-radius: 50%;
  color: white;
  font-size: 24px;
  line-height: 1;
  cursor: pointer;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: center;
  touch-action: manipulation;
  min-width: 44px;
  min-height: 44px;
  transition: background 0.2s ease;

  &:active {
    transform: scale(0.9);
    background: rgba(0, 0, 0, 0.7);
  }

  &:hover {
    background: rgba(0, 0, 0, 0.7);
  }
`;

interface StoryViewerProps {
  stories: Story[];
  currentIndex: number;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
}

export function StoryViewer({
  stories,
  currentIndex,
  onClose,
  onChangeIndex,
}: StoryViewerProps) {
  const [loaded, setLoaded] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const progressTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const touchHoldTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const pausedProgressRef = useRef<number>(0);
  const currentStory = stories[currentIndex];

  // Handle browser back button
  useEffect(() => {
    const handlePopState = () => {
      onClose();
    };

    // Push state to history when story viewer opens
    window.history.pushState({ storyViewer: true }, "");
    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [onClose]);

  // Reset state when story changes
  useEffect(() => {
    setLoaded(false);
    setProgress(0);
    setError(false);
    setIsPaused(false);
    pausedProgressRef.current = 0; // Reset paused progress for new story
  }, [currentIndex]);

  // Check if image is already loaded (cached) when image ref is set
  const handleImageRef = (img: HTMLImageElement | null) => {
    imageRef.current = img;
    if (img) {
      if (img.complete && img.naturalWidth > 0) {
        // Image is already loaded (cached)
        setLoaded(true);
        setError(false);
      } else if (img.complete && img.naturalWidth === 0) {
        // Image failed to load
        setError(true);
        setLoaded(false);
      }
    }
  };

  // Double-check image load status after render (for edge cases)
  useEffect(() => {
    if (imageRef.current) {
      const img = imageRef.current;
      if (img.complete && img.naturalWidth > 0 && !loaded) {
        setLoaded(true);
        setError(false);
      } else if (img.complete && img.naturalWidth === 0 && !error) {
        setError(true);
        setLoaded(false);
      }
    }
  }, [currentIndex, loaded, error]);

  // Auto-advance timer
  useEffect(() => {
    if (!currentStory || error || isPaused) return;

    // Clear existing timers
    if (timerRef.current) clearTimeout(timerRef.current);
    if (progressTimerRef.current) clearInterval(progressTimerRef.current);

    // Calculate remaining time based on paused progress
    const remainingProgress = 100 - pausedProgressRef.current;
    const remainingTime = (remainingProgress / 100) * 5000;

    // Start progress animation
    progressTimerRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          return 100;
        }
        return prev + 2; // Update every 100ms (5000ms / 50 = 2% per update)
      });
    }, 100);

    // Auto-advance after remaining time
    timerRef.current = setTimeout(() => {
      if (currentIndex < stories.length - 1) {
        onChangeIndex(currentIndex + 1);
      } else {
        onClose();
      }
    }, remainingTime);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (progressTimerRef.current) clearInterval(progressTimerRef.current);
    };
  }, [
    currentIndex,
    currentStory,
    error,
    isPaused,
    stories.length,
    onChangeIndex,
    onClose,
  ]);

  // Pause story on hold
  const handlePause = () => {
    if (!isPaused) {
      pausedProgressRef.current = progress;
      setIsPaused(true);
      // Clear timers
      if (timerRef.current) clearTimeout(timerRef.current);
      if (progressTimerRef.current) clearInterval(progressTimerRef.current);
    }
  };

  // Resume story
  const handleResume = () => {
    if (isPaused) {
      setIsPaused(false);
      // Progress will continue from where it was paused
    }
  };

  // Handle touch events for mobile navigation and pause
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;

    // Start hold timer for pause (after 200ms of holding)
    touchHoldTimer.current = setTimeout(() => {
      handlePause();
    }, 200);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    // Clear hold timer
    if (touchHoldTimer.current) {
      clearTimeout(touchHoldTimer.current);
      touchHoldTimer.current = null;
    }

    // Resume if paused
    if (isPaused) {
      handleResume();
      touchStartX.current = null;
      touchStartY.current = null;
      return;
    }

    if (touchStartX.current === null || touchStartY.current === null) return;

    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;
    const diffX = touchStartX.current - touchEndX;
    const diffY = touchStartY.current - touchEndY;

    // Only handle horizontal swipes (ignore vertical scrolling)
    if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 50) {
      if (diffX > 0) {
        // Swipe left - next story
        handleNext();
      } else {
        // Swipe right - previous story or exit if on first story
        handlePrev();
      }
    }

    touchStartX.current = null;
    touchStartY.current = null;
  };

  const handleTouchCancel = () => {
    // Clear hold timer on touch cancel
    if (touchHoldTimer.current) {
      clearTimeout(touchHoldTimer.current);
      touchHoldTimer.current = null;
    }
    if (isPaused) {
      handleResume();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      onChangeIndex(currentIndex - 1);
    } else {
      // Exit from stories when on first story
      onClose();
    }
  };

  const handleNext = () => {
    if (currentIndex < stories.length - 1) {
      onChangeIndex(currentIndex + 1);
    } else {
      onClose();
    }
  };

  const handleImageError = () => {
    setError(true);
    setLoaded(false);
  };

  const handleImageLoad = () => {
    setLoaded(true);
    setError(false);
  };

  return (
    <StoryViewerContainer
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchCancel}
    >
      {/* Close button */}
      <CloseButton onClick={onClose} aria-label="Close story viewer">
        ×
      </CloseButton>

      {/* Progress bar for current story only */}
      <StoryProgressContainer>
        <ProgressBar progress={progress} />
      </StoryProgressContainer>

      {/* Story content */}
      <StoryContent>
        {error ? (
          <StoryError>
            <ErrorIcon>⚠️</ErrorIcon>
            <ErrorText>Failed to load image</ErrorText>
            <RetryButton
              onClick={() => {
                setError(false);
                setLoaded(false);
              }}
            >
              Retry
            </RetryButton>
          </StoryError>
        ) : !loaded ? (
          <StoryLoading>
            <LoadingSpinner />
            <LoadingText>Loading...</LoadingText>
          </StoryLoading>
        ) : null}

        {currentStory && (
          <StoryImage
            ref={handleImageRef}
            src={currentStory.imageUrl}
            alt={`Story ${currentStory.id}`}
            $loaded={loaded}
            onLoad={handleImageLoad}
            onError={handleImageError}
            key={`story-${currentStory.id}-${currentIndex}`}
          />
        )}
      </StoryContent>

      {/* Navigation areas */}
      <StoryNavLeft
        onClick={handlePrev}
        role="button"
        aria-label={currentIndex === 0 ? "Exit stories" : "Previous story"}
      />
      <StoryNavRight
        onClick={handleNext}
        role="button"
        aria-label="Next story"
      />
    </StoryViewerContainer>
  );
}
