<!-- SYNC IMPACT REPORT
Version change: 2.0.0 → 3.0.0
Modified principles: Completely replaced previous constitution with Spec-4 requirements
Added sections: MCP Tools section, AI Agent Rules, Conversation & Persistence requirements
Removed sections: Previous Todo Web Application principles
Templates requiring updates: ⚠ .specify/templates/plan-template.md / ⚠ .specify/templates/spec-template.md / ⚠ .specify/templates/tasks-template.md
Follow-up TODOs: Update templates to reflect new constitution principles
-->
# Todo AI Chatbot Constitution (Spec-4)

## Core Principles

### I. Spec-Driven Development (NON-NEGOTIABLE)
All features must be defined in specs before implementation begins. Every change to the codebase must have a corresponding update to the specification documents in `/specs`. This ensures clear requirements, reduces miscommunication, and creates a single source of truth for the project's intended behavior.

### II. Stateless Backend Architecture
The backend must be completely stateless with all data persisted in the database. No in-memory storage of user data, tasks, or conversation state. All information must survive server restarts and scale horizontally across multiple instances.

### III. MCP Tool-Based Task Management
All task operations must be performed exclusively through MCP (Model Control Protocol) tools. Direct database queries or operations outside the defined MCP tools are prohibited. This ensures consistent data handling and auditability.

### IV. Natural Language Interface
The system must provide an AI-driven natural language interface that interprets user commands and translates them into appropriate MCP tool calls. The interface should be intuitive and handle various ways users might express their intentions.

### V. Conversation Persistence
All conversation history must be stored in the database and associated with a unique `conversation_id`. The AI agent must be able to resume conversations from any point, maintaining context across sessions.

### VI. MCP Tool Compliance
The AI agent must strictly adhere to the MCP tool specifications when performing operations. All tool calls must follow the defined schema exactly, with proper error handling for failed operations.

## Additional Constraints

### MCP Tools Available
The following MCP tools are the only allowed methods for data manipulation:
1. `add_task(task_text: str) -> dict`
2. `list_tasks() -> list`
3. `complete_task(task_id: int) -> dict`
4. `delete_task(task_id: int) -> dict`
5. `update_task(task_id: int, new_task_text: str) -> dict`

### AI Agent Rules
- Must interpret natural language commands and map them to appropriate MCP tool calls
- Always confirm destructive actions (delete, complete) before executing
- Handle errors gracefully and provide informative feedback to users
- Resume conversations from stored context when continuing previous sessions

### Architecture Standards
- Clean separation between frontend (ChatKit), AI processing, and MCP tools
- Stateless backend with all state stored in the database
- Proper error handling and logging for debugging
- Secure API endpoints with appropriate authentication

## Development Workflow

### Feature Implementation Process
1. Define feature requirements in `/specs/[feature-name]/spec.md`
2. Create implementation plan in `/specs/[feature-name]/plan.md`
3. Break down implementation into testable tasks in `/specs/[feature-name]/tasks.md`
4. Implement features following the defined tasks
5. Test each user story independently before integration

### Code Review Requirements
- All pull requests must verify compliance with this constitution
- Changes must align with the defined specifications
- MCP tool usage must be validated for correctness
- Architecture decisions must follow the stateless principle

### Quality Gates
- All user stories must be independently testable
- Features must work for multiple users with proper data isolation
- MCP tools must be used exclusively for data operations
- Code must follow clean architecture principles with proper separation of concerns

## Governance

This constitution supersedes all other development practices for the Todo AI Chatbot project. All amendments must be documented with proper justification and approval. The constitution must be referenced during all code reviews and architectural decisions. Compliance reviews should occur regularly to ensure adherence to these principles.

**Version**: 3.0.0 | **Ratified**: 2026-01-19 | **Last Amended**: 2026-02-08