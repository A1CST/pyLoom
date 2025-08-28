import React from 'react';

const TPSSlider = ({ value, onChange }) => {
  const handleSliderChange = (e) => {
    const newValue = parseInt(e.target.value);
    onChange(newValue);
    // You can add logic here to use the TPS value, e.g., update LiteGraph's tick rate
    // mainGraph.set_mode(LGraph.LITEGRAPH_MODE_REALTIME, parseFloat(newValue));
  };

  return (
    <div className="tps-slider-container">
      <label htmlFor="tps-slider">
        TPS: <span id="tps-value">{value}</span>
      </label>
      <input
        type="range"
        id="tps-slider"
        min="1"
        max="60"
        value={value}
        onChange={handleSliderChange}
      />
    </div>
  );
};

export default TPSSlider;