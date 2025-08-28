# pyLoom

![pyLoom](pyloom.png)

**A Visual Programming Environment for Python - Making AI-Driven Development Transparent**

pyLoom is a revolutionary visual programming environment for Python, designed to help both humans and AI build, visualize, and execute complex scripts through an intuitive node-based interface. Inspired by tools like ComfyUI, pyLoom transforms your code into an interactive, real-time graph where you can see how functions, classes, and processes connect and interact.

## 🚀 Current Status

**Version**: Alpha Development  
**Status**: Core functionality implemented with working canvas, node system, and execution engine

### ✅ What's Working
- **Interactive Canvas**: Fully functional LiteGraph-based node editor with pan, zoom, and selection
- **Node Library**: Basic nodes (Constant, Watch, String, Boolean), Math nodes (Sum, Subtract, Multiply, Divide), Logic nodes (AND, OR, NOT, If)
- **Real-time Execution**: Live workflow validation and execution with visual feedback
- **Control Panel**: Environment management, script tools, API configuration, and settings
- **Python Node Extensions (PNE)**: Package management system for extending node capabilities
- **Global Console**: Real-time logging with categorized output (success, error, info, warnings)
- **Multi-tab Interface**: Support for multiple workflows with tab management
- **Workflow Validation**: Comprehensive rules engine with error checking and warnings

### 🔧 Technical Architecture

**Frontend**: React 18.x with modern hooks and context API
- **Canvas**: LiteGraph.js for node-based visual programming
- **Styling**: Custom dark theme with responsive design
- **State Management**: React Context for global state (GraphContext, ConsoleContext)
- **Real-time Updates**: WebSocket integration for live feedback

**Backend**: Flask-based API server
- **Execution Engine**: Python script processing and validation
- **WebSocket Server**: Real-time communication for execution feedback
- **RESTful API**: Workflow management and data persistence

**Communication Layer**:
- RESTful API calls for workflow data management
- WebSockets for real-time logging and execution feedback
- JSON-based data exchange between frontend and backend

## 🛠️ Installation & Setup

### Prerequisites
- **Python 3.8+** with pip
- **Node.js 14+** with npm
- **Git** (for repository management)

### Quick Start

1. **Clone the repository**
```bash
git clone https://github.com/A1CST/pyLoom.git
cd pyLoom
```

2. **Backend Setup (Flask)**
```bash
# Create and activate virtual environment
python -m venv venv

# Windows
venv\Scripts\activate

# macOS/Linux
source venv/bin/activate

# Install Python dependencies
pip install Flask Flask-CORS
```

3. **Frontend Setup (React)**
```bash
# Navigate to frontend and install dependencies
cd frontend
npm install
```

4. **Run the Application**
```bash
# Terminal 1: Start Flask backend
python server.py

# Terminal 2: Start React frontend
cd frontend
npm start
```

The application will automatically open in your browser at `http://localhost:3000` with the backend running on `http://localhost:5000`.

## 📖 Usage Guide

### Creating Your First Workflow
1. **Add Nodes**: Click nodes from the left panel or right-click on canvas
2. **Connect Nodes**: Drag from output slots to input slots
3. **Configure Values**: Double-click nodes to edit properties
4. **Execute**: Click "Execute Workflow" to run your visual program
5. **Monitor**: Watch real-time output in the global console

### Control Panel Features
- **Environment**: Switch between development/production modes
- **Scripts**: Access common workflow operations
- **API**: Configure backend connections and endpoints  
- **Settings**: Customize canvas behavior and preferences
- **Tools**: Access workflow validation and debugging tools

### Python Node Extensions (PNE)
Manage and extend pyLoom's capabilities through the PNE system:
- **Package Browser**: Discover available node packages
- **Enable/Disable**: Control which extensions are active
- **Custom Nodes**: Import your own Python functions as visual nodes

## 🔮 Future Integrations & Roadmap

### Phase 1: AI Integration (In Progress)
- **Claude CLI Integration**: Real-time visualization of AI code generation
- **Gemini API Support**: Direct integration with Google's AI models
- **AI-Assisted Node Creation**: Automatic node generation from natural language descriptions

### Phase 2: Enhanced Development Tools
- **Python AST Parser**: Automatic conversion of existing Python scripts to visual nodes
- **Debugging Interface**: Step-through debugging with visual execution flow
- **Version Control**: Git integration for workflow versioning
- **Collaborative Editing**: Multi-user real-time collaboration

### Phase 3: Advanced Execution
- **Distributed Computing**: Execute workflows across multiple machines
- **Cloud Deployment**: One-click deployment to cloud platforms
- **Performance Profiling**: Visual performance analysis and optimization
- **Docker Integration**: Containerized execution environments

### Phase 4: Ecosystem Expansion
- **Plugin Marketplace**: Community-driven node extensions
- **Template Library**: Reusable workflow patterns and templates
- **Enterprise Features**: Advanced security, auditing, and compliance tools
- **Mobile Companion**: iOS/Android apps for monitoring and basic editing

## 🏗️ Architecture Deep Dive

### Node System
pyLoom's node system is built on LiteGraph.js with custom extensions:
- **Node Types**: Basic (data), Math (operations), Logic (control flow), Custom (user-defined)
- **Slot System**: Typed inputs/outputs with automatic validation
- **Execution Engine**: Topological sorting for proper execution order

### Data Flow
1. **Visual Design**: Users create workflows by connecting nodes
2. **Validation**: Real-time checking of data types and connections
3. **Compilation**: Visual graph converted to executable Python code
4. **Execution**: Backend processes the workflow with live feedback
5. **Results**: Output displayed in console and returned to connected nodes

### Extensibility
- **Custom Nodes**: Python functions automatically wrapped as visual nodes
- **Type System**: Rich data type support with automatic conversion
- **Plugin API**: Well-defined interfaces for extending functionality

## 🤝 Contributing

pyLoom is in active development. We welcome contributions in:
- **Node Development**: Creating new node types and categories
- **UI/UX Improvements**: Enhancing the visual interface and user experience
- **Backend Features**: Expanding the execution engine and API
- **Documentation**: Improving guides and examples
- **Testing**: Building comprehensive test suites

## 📄 License

[License information to be determined]

## 🔗 Links

- **Repository**: https://github.com/A1CST/pyLoom.git
- **Issues**: Report bugs and feature requests
- **Discussions**: Community Q&A and ideas

---

**pyLoom** - Making AI and human-driven programming more transparent, intuitive, and collaborative.
