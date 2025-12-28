import styled from "styled-components";

const MobileOnlyWarningContainer = styled.div`
  width: 100vw;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
`;

const WarningContent = styled.div`
  background: white;
  border-radius: 16px;
  padding: 32px 24px;
  text-align: center;
  max-width: 400px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
`;

const WarningIcon = styled.div`
  font-size: 64px;
  margin-bottom: 16px;
`;

const WarningTitle = styled.h2`
  margin: 0 0 12px;
  color: #333;
  font-size: 24px;
`;

const WarningText = styled.p`
  margin: 12px 0;
  color: #666;
  font-size: 16px;
  line-height: 1.5;
`;

const WarningNote = styled.p`
  font-size: 14px;
  color: #999;
  margin-top: 8px;
`;

export function MobileOnlyWarning() {
  return (
    <MobileOnlyWarningContainer>
      <WarningContent>
        <WarningIcon>📱</WarningIcon>
        <WarningTitle>Mobile Only</WarningTitle>
        <WarningText>
          This app is designed for mobile devices. Please open it on a
          smartphone or tablet, or resize your browser window to a mobile
          viewport.
        </WarningText>
        <WarningNote>Minimum width: 320px</WarningNote>
      </WarningContent>
    </MobileOnlyWarningContainer>
  );
}

