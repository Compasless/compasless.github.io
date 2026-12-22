import React from "react";
import { AbsoluteFill, Composition, interpolate, registerRoot, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";

const fps = 30;
const frames = 150;

function Release() {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, frames - 1], [1, 1.02]);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#193735" }}>
      <Video
        muted
        src={staticFile("launch-take.mp4")}
        style={{
          width: "100%", height: "100%", objectFit: "cover",
          transform: `scale(${scale})`,
          filter: "contrast(1.06) saturate(0.86)",
        }}
      />
    </AbsoluteFill>
  );
}

function Root() {
  return <Composition id="AratiRelease" component={Release} width={536} height={712} fps={fps} durationInFrames={frames} />;
}

registerRoot(Root);
