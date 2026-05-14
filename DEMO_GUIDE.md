# Performa — Demo & Testing Guide

This guide is designed to help you verify the platform's stability and effectively showcase its features during a workshop or presentation.

---

## 🧪 Testing Checklist

Before deploying or presenting, verify the following core flows:

- [ ] **Authentication Flow**: Register a new user, log out, and log back in.
- [ ] **RBAC Enforcement**: Log in as an `EMPLOYEE`. Attempt to navigate to `/admin/panel` manually via the URL bar. Verify you are caught by the `ProtectedRoute` and redirected to the dashboard.
- [ ] **Advanced Filtering**: Navigate to Employees. Open the Filters panel. Search for a specific department and confirm the pagination resets properly.
- [ ] **The Review Pipeline**: 
  1. Login as Manager -> Create Review for direct report.
  2. Login as Employee -> Fill out self-evaluation and submit.
  3. Login as Manager -> Fill out manager evaluation and submit.
  4. Login as Employee -> Acknowledge the review.
  Verify the Timeline UI updates correctly at each stage.
- [ ] **Auto-Reminders**: Create a goal with a deadline set to yesterday. Refresh the page or log out/in. Click the Notification bell in the top right to verify the system generated an "Overdue Goal" alert.
- [ ] **Dark Mode**: Toggle the dark mode switch in the top navbar and verify all charts, tables, and dialogs invert correctly without unreadable text.

---

## 🎤 Workshop Presentation Tips

If you are showcasing this project in a portfolio review or technical workshop, follow this narrative arc:

### 1. The Hook (The Dashboard)
Start by logging in as an `ADMIN` or `MANAGER`. Land directly on the **Analytics Dashboard**. Point out the Recharts data visualizations. Explain that this platform isn't just a database; it turns HR data into actionable intelligence.

### 2. The Core Problem (Skill Gaps)
Navigate to the **Skill Gap Analysis** page. Explain how traditional HR systems fail to track actual competencies. Show how Performa compares an employee's current proficiency matrix against role benchmarks to instantly identify weaknesses.

### 3. The Solution (Training & Goals)
Show how the platform addresses those gaps. Navigate to **Training** to show how courses are linked to specific skills. Jump to **Goals** to show how managers track the completion of development objectives.

### 4. The Capstone (Predictive Analytics)
This is the "Wow" moment. Navigate to:
1. **Promotion Readiness**: Show the Radar charts. Explain the 40/20/20/20 weighting algorithm combining performance, goals, leadership, and training.
2. **Attrition Risk Prediction**: Show the Recharts BarChart. Explain how the backend auto-scans for behavioral apathy (overdue goals, dropping ratings) to flag flight risks *before* they quit.

### 5. Security & Administration
Conclude by opening the **Admin Control Panel**. Emphasize the immutable Activity Logs and the strict RBAC middleware, proving that the application is built with enterprise-grade security architecture in mind.

---

## 🚀 Deployment Checklist

When ready to push to production (e.g., Vercel + Render + Supabase):

1. **Database**: Provision a managed PostgreSQL instance (e.g., Supabase, Neon). Update `DATABASE_URL`.
2. **Environment Variables**: Ensure `JWT_SECRET` is set to a secure, random string in production.
3. **CORS**: Update `backend/src/index.js` CORS configuration to strictly allow your frontend's production domain.
4. **Build Frontend**: Run `npm run build` in the frontend directory to generate the optimized static bundle.
