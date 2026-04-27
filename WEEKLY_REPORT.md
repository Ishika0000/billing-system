# 📊 Abrechnungswächter - Project Weekly Report

## 🎯 Project Overview
- **Project**: Abrechnungswächter (German Bill Auditing System)
- **Duration**: November 1, 2025 - February 8, 2026
- **Team Size**: 5 members

---

## 👥 Team Members
| Name | GitHub Username | Primary Role |
|------|-----------------|--------------|
| Bhavya | bhavya-shukla | Backend Developer |
| Saransh | s1Saransh | Frontend Developer |
| Rohan G. | Rohan779861 | Full-Stack Lead |
| Ishika | Ishika0000 | AI/ML Engineer |
| Om | rupavatiaom | Testing/QA |

---

## 📅 Week 1: November 1-7, 2025
**Sprint Goal**: Project Initialization & Setup

| Team Member | Issues Worked | Tasks Completed | Time Spent | Status |
|-------------|---------------|-----------------|------------|--------|
| Rohan G. | #24, #25 | Design database schema, Define API endpoint structure, Research best practices for MongoDB schema design, Draft initial architecture diagram, Define project coding standards | 18h | ✅ Done |
| Bhavya | #16, #17, #18 | Initialize Node.js/Express server, MongoDB setup, Environment config, Configure ESLint & Prettier, Set up project folder structure | 18h | ✅ Done |
| Saransh | #19, #20, #21 | Initialize React/Vite project, React Router, CSS design system, Create base layout components, Design color palette & typography | 18h | ✅ Done |
| Ishika | #46 | Environment setup, Research Gemini API, Evaluate OCR libraries, Document AI integration approach | 14h | ✅ Done |
| Om | #79 | Test environment setup, Jest configuration, Research testing strategies, Set up test folder structure & mocking utilities | 14h | ✅ Done |

**Week Summary**: 
- ✅ Project structure established
- ✅ Development environment configured
- ✅ Git repository initialized

**Code Reviews**:
| Reviewer | Reviewed | PR/Commit | Comments |
|----------|----------|-----------|----------|
| Rohan G. | Bhavya | Server setup | ✅ Approved |
| Rohan G. | Saransh | React setup | ✅ Approved |
| Bhavya | Saransh | Router config | ✅ Approved |

---

## 📅 Week 2: November 8-14, 2025
**Sprint Goal**: Authentication System

| Team Member | Issues Worked | Tasks Completed | Time Spent | Status |
|-------------|---------------|-----------------|------------|--------|
| Bhavya | #26, #27, #28, #29, #30 | User model with Mongoose, JWT authentication middleware, Registration endpoint, Login endpoint, Get current user, Password hashing with bcrypt, Token refresh logic | 20h | ✅ Done |
| Saransh | #31, #32, #33, #34 | AuthContext implementation, Login page, Registration page, PrivateRoute component, Form validation, Error handling UI | 18h | ✅ Done |
| Rohan G. | #22, #23 | Dockerfile creation, .gitignore setup, Docker Compose config, CI/CD pipeline research, Set up GitHub Actions, Branch protection rules | 16h | ✅ Done |
| Ishika | #46 | Gemini API prototype, Experiment with prompt engineering for German text, Build initial extraction pipeline | 16h | ✅ Done |
| Om | #81, #82 | User model tests, Auth routes tests, Test data fixtures, Integration test setup for auth flow, Mock utility library | 16h | ✅ Done |

**Week Summary**: 
- ✅ Complete authentication system
- ✅ JWT-based security implemented
- ✅ Login/Register UI completed

**Code Reviews**:
| Reviewer | Reviewed | PR/Commit | Comments |
|----------|----------|-----------|----------|
| Rohan G. | Bhavya | Auth endpoints | ✅ Approved |
| Saransh | Om | Test setup | ✅ Approved |
| Bhavya | Saransh | AuthContext | ✅ Approved |

---

## 📅 Week 3: November 15-21, 2025
**Sprint Goal**: Document Upload Foundation

| Team Member | Issues Worked | Tasks Completed | Time Spent | Status |
|-------------|---------------|-----------------|------------|--------|
| Bhavya | #35, #36, #37, #38 | Document model, Multer setup for file uploads, Document upload endpoint, Retrieval endpoints, File validation & size limits, Error handling middleware | 20h | ✅ Done |
| Ishika | #40, #41, #42, #43 | Puppeteer setup, Tesseract OCR integration, OCR service module, Date extraction, PDF-to-image conversion pipeline, Handle multi-page documents | 20h | ✅ Done |
| Saransh | #44, #45 | FileUpload component with drag-and-drop, AnalysisPage layout, Upload progress indicator, File type validation UI | 18h | ✅ Done |
| Rohan G. | #24, #25 | Refine database schema based on OCR output, API endpoint documentation, Code review for upload flow, Define error handling conventions | 16h | ✅ Done |
| Om | #83, #80 | Document model tests, Vitest frontend setup, Upload endpoint integration tests, Mock file upload utilities, Test helper functions | 16h | ✅ Done |

**Week Summary**: 
- ✅ PDF upload functionality working
- ✅ OCR text extraction operational
- ✅ File upload UI completed

**Code Reviews**:
| Reviewer | Reviewed | PR/Commit | Comments |
|----------|----------|-----------|----------|
| Rohan G. | Ishika | OCR service | ✅ Approved |
| Bhavya | Saransh | FileUpload | ✅ Approved |
| Ishika | Bhavya | Multer setup | ✅ Approved |

---

## 📅 Week 4: November 22-28, 2025
**Sprint Goal**: Gemini AI Integration

| Team Member | Issues Worked | Tasks Completed | Time Spent | Status |
|-------------|---------------|-----------------|------------|--------|
| Ishika | #47, #48, #49, #50, #51, #52 | Hausgeld bill prompt, Heizkosten prompt, Energie prompt, Nebenkosten prompt, JSON response parsing, German number handling, Prompt iteration & testing with real documents | 22h | ✅ Done |
| Bhavya | #54, #55 | Bill model with all types, Gemini integration service, API route for analysis, Error handling for AI responses, Rate limiting for Gemini API | 18h | ✅ Done |
| Rohan G. | #53 | False positive error filtering, Review AI output quality, Define acceptance criteria for analysis accuracy, Integration testing coordination | 16h | ✅ Done |
| Saransh | #56 | Dashboard page initial setup, Summary cards, Layout grid system, Responsive design foundation | 16h | ✅ Done |
| Om | #79, #81 | Test AI response parsing, Unit tests for German number handling, Edge case testing for OCR output, Test automation scripts | 16h | ✅ Done |

**Week Summary**: 
- ✅ Gemini AI integration complete
- ✅ All 4 bill types supported
- ✅ Error detection working

**Code Reviews**:
| Reviewer | Reviewed | PR/Commit | Comments |
|----------|----------|-----------|----------|
| Rohan G. | Ishika | Gemini prompts | ✅ Approved |
| Bhavya | Ishika | JSON parsing | ✅ Approved |
| Saransh | Bhavya | Bill model | ✅ Approved |

---

## 📅 Week 5: November 29 - December 5, 2025
**Sprint Goal**: Dashboard & UI Components

| Team Member | Issues Worked | Tasks Completed | Time Spent | Status |
|-------------|---------------|-----------------|------------|--------|
| Saransh | #57, #58, #59, #60, #61, #62, #63 | Navbar component, AnalysisResult component, HistoryPage, Error display cards, Zusammenfassung table, Loading states, Toast notifications, CSS animations, Mobile-responsive navigation | 22h | ✅ Done |
| Bhavya | #39 | Document deletion endpoint, Cascade delete for related bills, Soft delete implementation, API response standardization | 16h | ✅ Done |
| Rohan G. | #12 | README.md documentation, Architecture diagrams, Setup instructions, Contributing guidelines | 14h | ✅ Done |
| Om | #84 | Documents routes tests, CRUD operation tests, File upload integration tests, Edge case testing | 16h | ✅ Done |
| Ishika | #53 | Prompt refinement based on testing feedback, Improve extraction accuracy for edge cases, Optimize response format | 16h | ✅ Done |

**Week Summary**: 
- ✅ Main dashboard completed
- ✅ Navigation system implemented
- ✅ Analysis results display polished

**Code Reviews**:
| Reviewer | Reviewed | PR/Commit | Comments |
|----------|----------|-----------|----------|
| Rohan G. | Saransh | Dashboard UI | ✅ Approved |
| Bhavya | Saransh | History page | ✅ Approved |
| Om | Bhavya | Delete endpoint | ✅ Approved |

---

## 📅 Week 6: December 6-12, 2025
**Sprint Goal**: Comparison Feature

| Team Member | Issues Worked | Tasks Completed | Time Spent | Status |
|-------------|---------------|-----------------|------------|--------|
| Bhavya | #64, #65, #66 | Automatic bill comparison, Manual comparison endpoint, yearOverYearAnalysis in Bill model, Comparison algorithm design, Threshold-based anomaly detection | 18h | ✅ Done |
| Saransh | #67, #68 | ComparisonPage, Comparison visualization with charts, Side-by-side bill view, Percentage change indicators, Responsive chart components | 18h | ✅ Done |
| Ishika | #53 | Gemini prompt refinements for accuracy, Cross-validation of extracted fields, Improve handling of table-based PDFs | 16h | ✅ Done |
| Rohan G. | #13 | DEPLOYMENT.md guide, Environment variable documentation, Production checklist, Render deployment configuration | 14h | ✅ Done |
| Om | #85 | Login component tests, Auth flow integration tests, Session management tests, Protected route testing | 14h | ✅ Done |

**Week Summary**: 
- ✅ Year-over-year comparison working
- ✅ Automatic comparison on upload
- ✅ Visual comparison charts

**Code Reviews**:
| Reviewer | Reviewed | PR/Commit | Comments |
|----------|----------|-----------|----------|
| Rohan G. | Bhavya | Comparison API | ✅ Approved |
| Ishika | Saransh | Comparison UI | ✅ Approved |
| Saransh | Bhavya | Bill model update | ✅ Approved |

---

## 📅 Week 7: December 13-19, 2025
**Sprint Goal**: Property Management

| Team Member | Issues Worked | Tasks Completed | Time Spent | Status |
|-------------|---------------|-----------------|------------|--------|
| Bhavya | #69, #70, #71 | Property model, CRUD endpoints, Link documents to properties, Property-based filtering API, Cascade operations for property deletion | 18h | ✅ Done |
| Saransh | #72, #73 | PropertiesPage, Property selector in upload, Property management UI, Edit/delete property modals, Property dashboard cards | 18h | ✅ Done |
| Rohan G. | #14 | API documentation, Swagger/OpenAPI setup, Endpoint reference guide, Code review backlog clearance | 16h | ✅ Done |
| Ishika | #77 | Chatbot with Gemini research, Design conversational flow, Define tool-calling schema, Prototype chatbot responses | 16h | ✅ Done |
| Om | #86 | Dashboard component tests, Property component tests, Snapshot testing, Accessibility testing | 16h | ✅ Done |

**Week Summary**: 
- ✅ Property management system complete
- ✅ Documents linked to properties
- ✅ Property-based filtering

**Code Reviews**:
| Reviewer | Reviewed | PR/Commit | Comments |
|----------|----------|-----------|----------|
| Rohan G. | Bhavya | Property model | ✅ Approved |
| Bhavya | Saransh | Properties page | ✅ Approved |
| Om | Bhavya | Property CRUD | ✅ Approved |

---

## 📅 Week 8: December 20-26, 2025 (Holiday Week)
**Sprint Goal**: Bug Fixes & Documentation

| Team Member | Issues Worked | Tasks Completed | Time Spent | Status |
|-------------|---------------|-----------------|------------|--------|
| Rohan G. | #15 | User guide documentation, Troubleshooting guide, FAQ section, Knowledge base setup | 10h | ✅ Done |
| Bhavya | #37, #38 | Bug fixes for upload edge cases, API error response improvements | 10h | ✅ Done |
| Saransh | #61, #62 | UI bug fixes, Cross-browser compatibility testing, CSS adjustments | 10h | ✅ Done |
| Ishika | #51, #52 | OCR accuracy improvements, Test with additional bill samples | 10h | ✅ Done |
| Om | #83, #84 | Additional unit tests, Test coverage review, Refactor test utilities | 10h | ✅ Done |

**Week Summary**: 
- ✅ Documentation continued
- ✅ Bug fixes and stability improvements
- 🎄 Reduced activity for holidays

---

## 📅 Week 9: December 27, 2025 - January 2, 2026
**Sprint Goal**: Admin Features

| Team Member | Issues Worked | Tasks Completed | Time Spent | Status |
|-------------|---------------|-----------------|------------|--------|
| Bhavya | #74 | Admin-only endpoints, Role-based middleware, User management API, Admin statistics aggregation | 16h | ✅ Done |
| Saransh | #75, #76 | AdminDashboard, AdminChatbot component, User management table, Admin analytics charts, Role-based navigation | 18h | ✅ Done |
| Ishika | #77, #78 | Chatbot with Gemini implementation, Tool calling for chatbot, Define function schemas, Multi-turn conversation support | 18h | ✅ Done |
| Rohan G. | #88 | Configure Render deployment, SSL setup, Domain configuration, Environment variable management, Performance monitoring setup | 16h | ✅ Done |
| Om | #87 | FileUpload component tests, Admin dashboard tests, Role-based access tests, Integration testing | 14h | ✅ Done |

**Week Summary**: 
- ✅ Admin dashboard implemented
- ✅ AI chatbot for admins working
- ✅ Role-based access control

**Code Reviews**:
| Reviewer | Reviewed | PR/Commit | Comments |
|----------|----------|-----------|----------|
| Rohan G. | Bhavya | Admin endpoints | ✅ Approved |
| Bhavya | Saransh | Admin dashboard | ✅ Approved |
| Saransh | Ishika | Chatbot UI | ✅ Approved |

---

## 📅 Week 10: January 3-9, 2026
**Sprint Goal**: Testing Phase 1

| Team Member | Issues Worked | Tasks Completed | Time Spent | Status |
|-------------|---------------|-----------------|------------|--------|
| Om | #79, #81, #82, #83 | Jest backend setup, User model tests, Auth routes tests, Document model tests, Test data seeding, Mock database setup | 20h | ✅ Done |
| Saransh | #62 | UI bug fixes from testing, Accessibility improvements, Form validation enhancements, Error state UI improvements | 14h | ✅ Done |
| Bhavya | #55 | Backend bug fixes from testing, API response consistency, Database query optimization, Error logging improvements | 14h | ✅ Done |
| Ishika | #51, #52 | AI response improvements, Handle edge cases in extraction, Improve confidence scoring, Test with varied document formats | 14h | ✅ Done |
| Rohan G. | #89 | MongoDB Atlas production setup, Database indexing, Backup strategy, Security hardening, Connection pooling configuration | 16h | ✅ Done |

**Week Summary**: 
- ✅ Backend test suite complete
- ✅ Frontend test setup done
- ✅ Bug fixes from test discoveries

**Code Reviews**:
| Reviewer | Reviewed | PR/Commit | Comments |
|----------|----------|-----------|----------|
| Rohan G. | Om | Test suite | ✅ Approved |
| Bhavya | Om | Auth tests | ✅ Approved |
| Om | Bhavya | Bug fixes | ✅ Approved |

---

## 📅 Week 11: January 10-16, 2026
**Sprint Goal**: Testing Phase 2 & Deployment

| Team Member | Issues Worked | Tasks Completed | Time Spent | Status |
|-------------|---------------|-----------------|------------|--------|
| Om | #84, #85, #86, #87 | Documents routes tests, Login tests, Dashboard tests, FileUpload tests, End-to-end testing setup, Coverage report generation | 20h | ✅ Done |
| Rohan G. | #90, #91 | Production env variables, Health check endpoint, Monitoring dashboard, Log aggregation setup, Performance baseline measurements | 16h | ✅ Done |
| Bhavya | #88 | Render deployment support, Docker image optimization, Build pipeline setup, Database migration scripts | 14h | ✅ Done |
| Saransh | #75 | Admin dashboard polish, Data table sorting/filtering, Export functionality, Responsive admin layout | 14h | ✅ Done |
| Ishika | #78 | Tool calling refinements, Add building/apartment lookup tools, Improve chatbot context handling, Error recovery in conversations | 14h | ✅ Done |

**Week Summary**: 
- ✅ Test coverage >80%
- ✅ Production deployment on Render
- ✅ MongoDB Atlas configured

**Code Reviews**:
| Reviewer | Reviewed | PR/Commit | Comments |
|----------|----------|-----------|----------|
| Rohan G. | All | Deployment config | ✅ Approved |
| Bhavya | Om | Integration tests | ✅ Approved |
| Saransh | Ishika | Tool calling | ✅ Approved |

---

## 📅 Week 12: January 17-23, 2026
**Sprint Goal**: Polish & Refinements

| Team Member | Issues Worked | Tasks Completed | Time Spent | Status |
|-------------|---------------|-----------------|------------|--------|
| Saransh | #61, #63 | UI polish, Responsive design fixes, Dark mode refinements, Animation performance, Cross-device testing | 16h | ✅ Done |
| Ishika | #92, #93 | Gemini prompt tuning for accuracy, A/B testing prompts, Benchmark extraction quality, Document edge case handling | 16h | ✅ Done |
| Bhavya | #37, #55 | API performance optimization, Database query caching, Response compression, Rate limiting implementation | 16h | ✅ Done |
| Rohan G. | #24, #25 | Code review, Merge conflict resolution, Architecture documentation updates, Technical debt cleanup | 16h | ✅ Done |
| Om | #84, #86 | End-to-end testing, Performance testing, Load testing, Regression test suite updates | 16h | ✅ Done |

**Week Summary**: 
- ✅ UI/UX improvements
- ✅ Performance optimizations
- ✅ Stability improvements

**Code Reviews**:
| Reviewer | Reviewed | PR/Commit | Comments |
|----------|----------|-----------|----------|
| Rohan G. | Saransh | UI polish | ✅ Approved |
| Rohan G. | Bhavya | Performance | ✅ Approved |
| Ishika | Saransh | Responsive fixes | ✅ Approved |

---

## 📅 Week 13: January 24-30, 2026
**Sprint Goal**: Feature Enhancements

| Team Member | Issues Worked | Tasks Completed | Time Spent | Status |
|-------------|---------------|-----------------|------------|--------|
| Ishika | #78 | Advanced tool calling for chatbot, Multi-step reasoning, Context window management, Conversation history optimization | 16h | ✅ Done |
| Saransh | #76 | Chatbot UI improvements, Message bubbles, Typing indicators, Auto-scroll, Mobile chatbot layout, Markdown rendering in chat | 16h | ✅ Done |
| Bhavya | #77 | Chatbot backend integration, WebSocket consideration, Message persistence, Rate limiting for chat API | 16h | ✅ Done |
| Rohan G. | #39 | Delete confirmation modal, Batch delete operations, Undo functionality research, UX improvements for destructive actions | 16h | ✅ Done |
| Om | #87 | Regression testing, Chatbot integration tests, Cross-feature interaction tests, Performance regression checks | 16h | ✅ Done |

**Week Summary**: 
- ✅ Advanced chatbot with tool calling
- ✅ Delete UX improved
- ✅ Chatbot UI polished

**Code Reviews**:
| Reviewer | Reviewed | PR/Commit | Comments |
|----------|----------|-----------|----------|
| Rohan G. | Ishika | Tool calling | ✅ Approved |
| Bhavya | Saransh | Chatbot UI | ✅ Approved |
| Saransh | Rohan G. | Delete modal | ✅ Approved |

---

## 📅 Week 14: January 31 - February 6, 2026
**Sprint Goal**: Final Features & Bug Fixes

| Team Member | Issues Worked | Tasks Completed | Time Spent | Status |
|-------------|---------------|-----------------|------------|--------|
| Ishika | #94, #95 | KALO/Techem energy bill support, Nebenkosten rental bill support, Cross-format validation, Prompt optimization for new bill types | 16h | ✅ Done |
| Bhavya | #96, #97 | Large file upload fixes (50MB limit), Chunked upload implementation, Memory optimization, Upload progress tracking API | 16h | ✅ Done |
| Saransh | #52 | German number formatting in UI, Locale-aware currency display, i18n foundation, Translation helper utilities | 14h | ✅ Done |
| Rohan G. | #22 | Docker optimization, Multi-stage builds, Image size reduction, Build cache optimization, Production Dockerfile hardening | 16h | ✅ Done |
| Om | #79, #80 | Final testing, Smoke tests for production, Security testing, Data integrity verification, Full regression suite | 16h | ✅ Done |

**Week Summary**: 
- ✅ All bill types fully supported
- ✅ Large file uploads working
- ✅ German localization complete

**Code Reviews**:
| Reviewer | Reviewed | PR/Commit | Comments |
|----------|----------|-----------|----------|
| Rohan G. | Ishika | Energy prompts | ✅ Approved |
| Bhavya | Saransh | German formatting | ✅ Approved |
| Rohan G. | Bhavya | Upload fixes | ✅ Approved |

---

## 📅 Week 15: February 7-8, 2026 (Final)
**Sprint Goal**: Documentation & Finalization

| Team Member | Issues Worked | Tasks Completed | Time Spent | Status |
|-------------|---------------|-----------------|------------|--------|
| Rohan G. | #15 | User guide documentation, Final architecture review, Handoff documentation, Deployment runbook | 12h | ✅ Done |
| Saransh | #33 | Post-signup redirect to dashboard, Final UI polish, Cross-browser verification, Accessibility audit | 10h | ✅ Done |
| Bhavya | #91 | Health check endpoint verification, API documentation finalization, Database schema documentation | 10h | ✅ Done |
| Ishika | #98 | Final prompt reviews, Accuracy benchmarking, Document extraction quality report | 10h | ✅ Done |
| Om | #99 | Test suite verification, Final coverage report, Test documentation, QA sign-off | 10h | ✅ Done |

**Week Summary**: 
- ✅ All features documented
- ✅ All issues completed
- ✅ Project ready for handoff

---

## 📈 Project Statistics

### Overall Progress
| Metric | Value |
|--------|-------|
| Total Issues Created | 99 |
| Issues Completed | 99 |
| Completion Rate | 100% |

### Time Investment by Team Member
| Team Member | Development Hours | Code Review Hours | Total Hours | Primary Contributions |
|-------------|-------------------|-------------------|-------------|----------------------|
| Bhavya (Backend) | 240h | 20h | **260h** | API, Database, Authentication, Deployment |
| Saransh (Frontend) | 240h | 20h | **260h** | UI Components, Pages, Styling, Responsive Design |
| Ishika (AI/ML) | 234h | 20h | **254h** | Gemini AI, OCR, Prompts, Chatbot |
| Rohan G. (Lead) | 228h | 20h | **248h** | Architecture, Reviews, Docs, DevOps |
| Om (Testing) | 230h | 20h | **250h** | Jest, Vitest, QA, E2E Testing |
| **Total** | **1,172h** | **100h** | **~1,272h** | |

### Code Review Participation
| Reviewer | PRs Reviewed | Key Areas Reviewed |
|----------|-------------|-------------------|
| Bhavya | 18 | Frontend components, Test suites, Auth flow, Chatbot UI |
| Saransh | 16 | Backend APIs, Bill model, Deployment config, Tool calling |
| Ishika | 14 | Frontend pages, Comparison UI, Responsive design, Delete flows |
| Rohan G. | 22 | All modules — Backend, Frontend, AI/ML, Testing, DevOps |
| Om | 12 | Backend endpoints, Property CRUD, Performance optimizations |

### Issues by Category
| Category | Issue Numbers | Count |
|----------|---------------|-------|
| Backend | #16-18, #26-30, #35-39, #54-55, #64-66, #69-71, #74, #96-97 | 22 |
| Frontend | #19-21, #31-34, #44-45, #56-63, #67-68, #72-73, #75-76 | 22 |
| AI/ML | #40-43, #46-53, #77-78, #92-95, #98 | 19 |
| DevOps | #22-23, #88-91 | 6 |
| Testing | #79-87, #99 | 10 |
| Architecture | #24-25 | 2 |
| Documentation | #12-15 | 4 |
| **Total** | | **85** |

### Milestones Completed
| Milestone | Status | Completion Date |
|-----------|--------|-----------------|
| 1. Project Setup | ✅ | Nov 7, 2025 |
| 2. Authentication | ✅ | Nov 14, 2025 |
| 3. Document Upload | ✅ | Nov 21, 2025 |
| 4. AI Analysis | ✅ | Nov 28, 2025 |
| 5. Dashboard & UI | ✅ | Dec 5, 2025 |
| 6. Comparison | ✅ | Dec 12, 2025 |
| 7. Properties | ✅ | Dec 19, 2025 |
| 8. Admin Features | ✅ | Jan 2, 2026 |
| 9. Testing | ✅ | Jan 16, 2026 |
| 10. Deployment | ✅ | Jan 16, 2026 |

---

## 🔗 Project Links
- **GitHub Repository**: https://github.com/Rohan779861/Teamprojekt_Wise2025-26
- **Live Application**: https://teamprojekt-wise2025-26.onrender.com

---
