# OLM Program Builder - React Version

A React-based node graph editor with ComfyUI-style interface, converted from the original HTML implementation.

## Features

- **Node-based visual programming** - Create programs by connecting nodes
- **Custom node creation** - Build your own reusable nodes
- **Real-time execution** - See results as you build
- **Backend integration** - Connect to Python backend for execution
- **Drag and drop interface** - Intuitive node placement and connection
- **Context menus** - Right-click to add nodes
- **Console output** - Real-time feedback and debugging

## Installation

1. **Install Node.js** (if not already installed)
   - Download from https://nodejs.org/
   - Recommended version: 16.x or higher

2. **Install dependencies**
   ```bash
   cd OLM_program_builder
   npm install
   ```

## Running the Application

1. **Start the React development server**
   ```bash
   npm start
   ```

2. **Open your browser**
   - The app will automatically open at http://localhost:3000
   - If it doesn't open automatically, navigate to http://localhost:3000

## Available Scripts

- `npm start` - Runs the app in development mode
- `npm run build` - Builds the app for production
- `npm test` - Launches the test runner
- `npm run eject` - Ejects from Create React App (advanced users only)

## Backend Integration

The application can connect to a Python backend server for node execution:

1. **Start the backend server** (if available)
   ```bash
   python server.py
   ```

2. **Backend Features**
   - Real-time workflow execution
   - Custom node processing
   - Python code generation
   - Status monitoring

## Usage

### Basic Operations

1. **Adding Nodes**
   - Right-click on the canvas to open context menu
   - Select a node type from the menu
   - Node will be placed at cursor position

2. **Moving Nodes**
   - Left-click and drag nodes to reposition
   - Canvas can be panned with middle mouse button

3. **Connecting Nodes**
   - Click and drag from an output (right side) to an input (left side)
   - Compatible connections will highlight

4. **Executing Workflows**
   - Click "Execute Workflow" button in the top-right of canvas
   - Results will appear in console output

### Creating Custom Nodes

1. **Switch to Node Creator Tab**
   - Click on "Node Creator" tab in the secondary navigation

2. **Design Your Node**
   - Enter a node title
   - Add inputs and outputs as needed
   - Configure the sub-graph logic

3. **Generate Node**
   - Click "Generate Node" button
   - Node will be added to custom nodes library

### Available Node Types

**Basic Nodes**
- Constant - Output a fixed value
- Watch - Monitor input values
- String - Output text values
- Boolean - Output true/false values

**Math Nodes**
- Sum - Add two numbers
- Subtract - Subtract two numbers
- Multiply - Multiply two numbers
- Divide - Divide two numbers

**Logic Nodes**
- AND - Logical AND operation
- OR - Logical OR operation
- NOT - Logical NOT operation
- If - Conditional branching

## Project Structure

```
src/
├── components/           # React components
│   ├── CanvasContainer.js   # Main graph canvas
│   ├── LeftPanel.js        # Node library panel
│   ├── RightPanel.js       # Generated code panel
│   ├── NodeCreator.js      # Custom node creation
│   └── ...
├── context/             # React context providers
│   ├── GraphContext.js     # Graph state management
│   └── ConsoleContext.js   # Console state management
├── App.js              # Main application component
├── index.js            # React entry point
└── index.css           # Global styles
```

## Troubleshooting

**Node dragging issues**
- Ensure you're using left mouse button on nodes
- Middle mouse button is for canvas panning

**Backend connection issues**
- Check that backend server is running on port 5000
- Verify firewall settings allow localhost connections

**Performance issues**
- Adjust TPS (Ticks Per Second) slider to optimize performance
- Close unused browser tabs to free up memory

## Development

This project was bootstrapped with Create React App and uses:
- React 18.x
- LiteGraph.js for node graph functionality
- Context API for state management
- CSS for styling (converted from original SCSS)

## License

[Add your license information here]