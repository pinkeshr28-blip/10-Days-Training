import { AppShell } from "@/components/AppShell";
import { DayCard } from "@/components/student/DayCard";
import { requireUser } from "@/lib/auth";
import { getStudentEnrollment } from "@/lib/queries/student";
import { studentNavLinks } from "@/lib/studentNav";
import { dayStatus } from "@/lib/dayStatus";

export default async function StudentCoursePage() {
  const currentUser = await requireUser("STUDENT");
  const enrollment = await getStudentEnrollment(currentUser.id);

  if (!enrollment) {
    return (
      <AppShell
        roleLabel="Student"
        userName={currentUser.name}
        navLinks={studentNavLinks("/student/course")}
      >
        <p className="text-sage-grey">
          You&apos;re not enrolled in a cohort yet — ask your admin to enrol you.
        </p>
      </AppShell>
    );
  }

  const now = new Date();
  const { cohort } = enrollment;

  return (
    <AppShell
      roleLabel="Student"
      userName={currentUser.name}
      navLinks={studentNavLinks("/student/course")}
    >
      <div className="mb-8">
        <p className="font-mono text-xs uppercase tracking-wider text-sage-grey mb-1">
          {enrollment.student.name}
        </p>
        <h1 className="font-display text-3xl text-ink">{cohort.courseTemplate.name}</h1>
        <p className="text-sage-grey mt-1">
          {cohort.name}
          {enrollment.tutor ? ` · Tutor: ${enrollment.tutor.name}` : ""}
        </p>
      </div>

      <div className="space-y-5">
        {cohort.courseTemplate.dayTemplates.map((template) => {
          const courseDay = cohort.courseDays.find((d) => d.dayNumber === template.dayNumber);
          const assignment = enrollment.dayAssignments.find(
            (a) => a.dayNumber === template.dayNumber
          );
          const reflection = enrollment.dailyReflections.find(
            (r) => r.dayNumber === template.dayNumber
          );
          const feedback = enrollment.tutorDayFeedback.find(
            (f) => f.dayNumber === template.dayNumber
          );

          return (
            <DayCard
              key={template.dayNumber}
              enrollmentId={enrollment.id}
              dayNumber={template.dayNumber}
              category={template.category}
              title={courseDay?.topicOverride || template.title}
              summary={template.summary}
              skillsTaught={template.skillsTaught}
              date={courseDay ? new Date(courseDay.date) : null}
              surgeryNumber={assignment?.surgeryNumber ?? null}
              pairedWithName={assignment?.pairedWithName ?? null}
              reflection={reflection ?? null}
              tutorFeedback={
                feedback ? { comment: feedback.comment, authorName: feedback.author.name } : null
              }
              status={dayStatus(courseDay ? new Date(courseDay.date) : null, now)}
            />
          );
        })}
      </div>
    </AppShell>
  );
}
