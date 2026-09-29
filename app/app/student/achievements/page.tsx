import type { Metadata } from "next";
import { Award, Compass, Flame, Sparkles, Star } from "lucide-react";
import { getStudentAchievements } from "@/services/students/achievements";
import { getStudentProgress } from "@/services/students/progress";
import { formatKzDate } from "@/utils/format-date";

export const metadata: Metadata = { title: "Жетістіктер" };

const iconMap: Record<string, typeof Star> = { star: Star, compass: Compass, sparkles: Sparkles, flame: Flame };

export default async function StudentAchievementsPage() {
  const [{ achievements, source }, { streak }] = await Promise.all([getStudentAchievements(), getStudentProgress()]);

  return (
    <>
      <div className="demo-breadcrumb">Басты бет / Жетістіктер</div>
      <div className="demo-heading"><div><h1>Жетістіктер</h1><p>Жеткен нәтижелер мен белгішелер.</p></div><div className="demo-date">{source === "demo" ? "ДЕМО ДЕРЕК" : "SUPABASE"}</div></div>
      <div className="demo-panel"><h2>Ағымдағы серия</h2><p className="streak-value">{streak} күн</p></div>
      {achievements.length ? (
        <div className="achievement-grid">
          {achievements.map((achievement) => {
            const Icon = iconMap[achievement.icon] ?? Award;
            return (
              <article className="feature-card" key={achievement.id}>
                <Icon size={18} />
                <h3>{achievement.title}</h3>
                <p>{achievement.description}</p>
                <small>{formatKzDate(achievement.earnedAt)}</small>
              </article>
            );
          })}
        </div>
      ) : <p className="studio-empty">Әзірге жетістік жоқ.</p>}
    </>
  );
}
