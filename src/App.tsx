import { useState, useEffect } from "react";
import styled from "styled-components";
import type { Story } from "./types";
import { StoriesList } from "./components/StoriesList";
import { StoryViewer } from "./components/StoryViewer";
import { MobileOnlyWarning } from "./components/MobileOnlyWarning";

const AppContainer = styled.div`
  width: 100%;
  min-height: 100vh;
  background: white;
  padding: 0;
  display: flex;
  flex-direction: column;
  overflow-x: hidden;

  @media (min-width: 769px) {
    display: none;
  }
`;

const AppHeader = styled.div`
  padding: 20px 16px 12px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
`;

const AppTitle = styled.h1`
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  color: white;
  text-align: center;

  @media (max-width: 360px) {
    font-size: 20px;
  }
`;

const ErrorContainer = styled.div`
  width: 100%;
  min-height: 100vh;
  background: white;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
`;

const ErrorMessage = styled.div`
  text-align: center;
  padding: 40px 20px;
  color: #666;
  font-size: 16px;
`;

const ErrorIcon = styled.div`
  font-size: 48px;
  margin-bottom: 16px;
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

const DummyCardsContainer = styled.div`
  padding: 16px;
  display: flex;
  gap: 16px;
  flex-direction: column;
`;

const DummyCard = styled.div`
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #666;
  font-size: 16px;
  font-weight: 500;
`;

function App() {
  const [stories, setStories] = useState<Story[]>([]);
  const [viewing, setViewing] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(true);
  const [viewedStories, setViewedStories] = useState<Set<number>>(new Set());

  // Check if device is mobile
  useEffect(() => {
    const checkMobile = () => {
      const width = window.innerWidth;
      setIsMobile(width <= 768); // Consider mobile if width <= 768px
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Fetch stories
  useEffect(() => {
    fetch("/stories.json")
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to fetch stories");
        }
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setStories(data);
        } else {
          throw new Error("Invalid stories data");
        }
      })
      .catch((err) => {
        console.error("Error fetching stories:", err);
        setError(err.message || "Failed to load stories");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // Show mobile warning if not on mobile
  if (!isMobile) {
    return <MobileOnlyWarning />;
  }

  // Show error state
  if (error && !loading) {
    return (
      <ErrorContainer>
        <ErrorMessage>
          <ErrorIcon>⚠️</ErrorIcon>
          <div>{error}</div>
          <RetryButton onClick={() => window.location.reload()}>
            Reload
          </RetryButton>
        </ErrorMessage>
      </ErrorContainer>
    );
  }

  // Story viewer
  if (viewing) {
    return (
      <StoryViewer
        stories={stories}
        currentIndex={currentIndex}
        onClose={() => {
          // Mark all stories up to currentIndex as viewed
          const newViewed = new Set(viewedStories);
          for (let i = 0; i <= currentIndex; i++) {
            newViewed.add(stories[i]?.id);
          }
          setViewedStories(newViewed);
          setViewing(false);
        }}
        onChangeIndex={(index) => {
          setCurrentIndex(index);
          // Mark current story as viewed
          const newViewed = new Set(viewedStories);
          newViewed.add(stories[index]?.id);
          setViewedStories(newViewed);
        }}
      />
    );
  }

  // Stories list
  return (
    <AppContainer>
      <AppHeader>
        <AppTitle>Stories</AppTitle>
      </AppHeader>
      <StoriesList
        stories={stories}
        onSelect={(index) => {
          setCurrentIndex(index);
          setViewing(true);
        }}
        loading={loading}
        viewedStories={viewedStories}
      />
      <DummyCardsContainer>
        <DummyCard>Dummy Post 1</DummyCard>
        <DummyCard>Dummy Post 2</DummyCard>
      </DummyCardsContainer>
    </AppContainer>
  );
}

export default App;
