import { Composition } from "remotion";
import { SunsetWaves } from "./Composition";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="SunsetWaves"
      component={SunsetWaves}
      durationInFrames={240}
      fps={30}
      width={1920}
      height={360}
    />
  );
};
