import styled from "styled-components";
import type { Story } from "../types";

const StoriesListContainer = styled.div`
  padding: 16px 12px;
  width: 100%;
`;

const StoriesListWrapper = styled.div`
  display: flex;
  overflow-x: auto;
  gap: 12px;
  padding: 8px 0;
  scrollbar-width: none; /* Firefox */
  -ms-overflow-style: none; /* IE and Edge */
  scroll-behavior: smooth;
  -webkit-overflow-scrolling: touch;

  &::-webkit-scrollbar {
    display: none; /* Chrome, Safari, Opera */
  }
`;

const StoryThumbnail = styled.div`
  flex: 0 0 auto;
  width: 70px;
  height: 70px;
  cursor: pointer;
  position: relative;
  touch-action: manipulation;
  min-width: 44px;
  min-height: 44px;
  user-select: none;
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;

  &:active {
    transform: scale(0.95);
    transition: transform 0.1s;
  }

  @media (max-width: 360px) {
    width: 60px;
    height: 60px;
  }
`;

const StoryThumbnailImageWrapper = styled.div<{ $viewed: boolean }>`
  width: 100%;
  height: 100%;
  border-radius: 50%;
  padding: 3px;
  background: ${(props) =>
    props.$viewed
      ? "linear-gradient(45deg, #c0c0c0 0%, #a0a0a0 100%)"
      : "linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)"};
  display: flex;
  align-items: center;
  justify-content: center;
`;

const StoryThumbnailImage = styled.img`
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
  background: #ddd;
  border: 2px solid white;
`;

const LoadingMessage = styled.div`
  text-align: center;
  padding: 40px 20px;
  color: #666;
  font-size: 16px;
`;

const ErrorMessage = styled.div`
  text-align: center;
  padding: 40px 20px;
  color: #666;
  font-size: 16px;
`;

interface StoriesListProps {
  stories: Story[];
  onSelect: (index: number) => void;
  loading: boolean;
  viewedStories: Set<number>;
}

export function StoriesList({
  stories,
  onSelect,
  loading,
  viewedStories,
}: StoriesListProps) {
  if (loading) {
    return (
      <StoriesListContainer>
        <LoadingMessage>Loading stories...</LoadingMessage>
      </StoriesListContainer>
    );
  }

  if (stories.length === 0) {
    return (
      <StoriesListContainer>
        <ErrorMessage>No stories available</ErrorMessage>
      </StoriesListContainer>
    );
  }

  return (
    <StoriesListContainer>
      <StoriesListWrapper>
        {stories.map((story, index) => {
          const isViewed = viewedStories.has(story.id);
          return (
            <StoryThumbnail
              key={story.id}
              onClick={() => onSelect(index)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelect(index);
                }
              }}
            >
              <StoryThumbnailImageWrapper $viewed={isViewed}>
                <StoryThumbnailImage
                  src={story.imageUrl}
                  alt={`Story ${story.id}`}
                  loading="lazy"
                />
              </StoryThumbnailImageWrapper>
            </StoryThumbnail>
          );
        })}
      </StoriesListWrapper>
    </StoriesListContainer>
  );
}

