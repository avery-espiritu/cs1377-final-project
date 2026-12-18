import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
from pathlib import Path

graphs_dir = Path(__file__).resolve().parent
data_path = graphs_dir.parent / "data" / "participants.csv"

df = pd.read_csv(data_path)

# only keep people who finished the study
df = df[df["finished"].astype(str).str.upper() == "TRUE"]

conditions = ["control", "leaderboard", "quests", "timed"]
names = ["Control", "Leaderboard", "Quests", "Timed"]
x = np.arange(len(conditions))


# Graph 1: average score gain
fig, ax = plt.subplots(figsize=(7, 4.6))
labels = []
for i, cond in enumerate(conditions):
    values = df[df["condition"] == cond]["gain"]
    mean = values.mean()
    se = values.std() / np.sqrt(len(values))
    ax.bar(i, mean, width=0.6, color=f"C{i}")
    ax.errorbar(i, mean, yerr=se, color="black", capsize=5)
    ax.text(i, mean + se + 0.1, f"{mean:.2f}", ha="center", va="bottom")
    labels.append(f"{names[i]} (n={len(values)})")
ax.set_xticks(x, labels)
ax.set_ylim(0, 7)
ax.set_ylabel("Score gain (post - pre, out of 7)")
ax.set_title("Average score gain by gamification tactic")
fig.savefig(graphs_dir / "1_score_gain.png", dpi=200, bbox_inches="tight")
plt.close(fig)


# Graph 2: average practice quiz accuracy
fig, ax = plt.subplots(figsize=(7, 4.6))
labels = []
for i, cond in enumerate(conditions):
    values = df[df["condition"] == cond]["lessonAccuracy"] * 100
    mean = values.mean()
    se = values.std() / np.sqrt(len(values))
    ax.bar(i, mean, width=0.6, color=f"C{i}")
    ax.errorbar(i, mean, yerr=se, color="black", capsize=5)
    ax.text(i, mean + se + 1.5, f"{mean:.1f}%", ha="center", va="bottom")
    labels.append(f"{names[i]} (n={len(values)})")
ax.set_xticks(x, labels)
ax.set_ylim(0, 110)
ax.set_ylabel("Practice quiz accuracy (%)")
ax.set_title("Average practice-lesson accuracy by gamification tactic")
fig.savefig(graphs_dir / "2_practice_accuracy.png", dpi=200, bbox_inches="tight")
plt.close(fig)


# Graph 3: median lesson time
# using the median here since a few people took much longer than everyone else
# error bars show the middle 50% of people (25th to 75th percentile)
fig, ax = plt.subplots(figsize=(7, 4.6))
labels = []
for i, cond in enumerate(conditions):
    values = df[df["condition"] == cond]["lessonSeconds"] / 60
    median = values.median()
    q1, q3 = values.quantile(0.25), values.quantile(0.75)
    ax.bar(i, median, width=0.6, color=f"C{i}")
    ax.errorbar(i, median, yerr=[[median - q1], [q3 - median]], color="black", capsize=5)
    ax.text(i, q3 + 0.1, f"{median:.2f}", ha="center", va="bottom")
    labels.append(f"{names[i]} (n={len(values)})")
ax.set_xticks(x, labels)
ax.set_ylim(0, 8)  # leave room above the bars for the labels
ax.set_ylabel("Time on lessons (minutes)")
ax.set_title("Median lesson time by gamification tactic")
fig.savefig(graphs_dir / "3_lesson_time.png", dpi=200, bbox_inches="tight")
plt.close(fig)


# Graph 4: survey ratings
questions = ["s-1", "s-2", "s-3", "s-4", "s-5", "s-6"]
question_names = ["Felt competitive", "Felt time pressure", "Worked toward\nmy own goals",
                  "Enjoyed it", "Put in a lot\nof effort", "Features helped\nme learn"]
bar_width = 0.2

fig, ax = plt.subplots(figsize=(9.5, 4.8))
q_x = np.arange(len(questions)) * 1.3
for i, cond in enumerate(conditions):
    group = df[df["condition"] == cond]
    means = [group[q].mean() for q in questions]
    ses = [group[q].std() / np.sqrt(len(group)) for q in questions]
    positions = q_x + (i - 1.5) * bar_width
    ax.bar(positions, means, width=bar_width, color=f"C{i}", label=f"{names[i]} (n={len(group)})")
    ax.errorbar(positions, means, yerr=ses, fmt="none", ecolor="black", capsize=3)
ax.set_xticks(q_x, question_names)
ax.set_ylim(1, 4.3)
ax.set_yticks(np.arange(1, 4.5, 0.5))
ax.set_ylabel("Mean rating (1-4)")
ax.set_title("Survey ratings by gamification tactic")
ax.legend(ncol=4, loc="upper left")
fig.savefig(graphs_dir / "4_survey.png", dpi=200, bbox_inches="tight")
plt.close(fig)


# Graph 5: pre-quiz vs final quiz
fig, ax = plt.subplots(figsize=(7, 4.6))
labels = []
for i, cond in enumerate(conditions):
    group = df[df["condition"] == cond]
    # one faint line per person
    for _, row in group.iterrows():
        ax.plot([i - 0.18, i + 0.18], [row["preScore"], row["postScore"]], color=f"C{i}", alpha=0.35)
    # group average
    pre_mean = group["preScore"].mean()
    post_mean = group["postScore"].mean()
    ax.plot([i - 0.18, i + 0.18], [pre_mean, post_mean], color="black", lw=2, marker="o")
    ax.text(i - 0.24, pre_mean, f"{pre_mean:.1f}", ha="right", va="center")
    ax.text(i + 0.24, post_mean, f"{post_mean:.1f}", ha="left", va="center")
    labels.append(f"{names[i]} (n={len(group)})")
ax.set_xticks(x, labels)
ax.set_xlim(-0.6, len(conditions) - 0.4)
ax.set_ylim(0, 7.5)
ax.set_ylabel("Quiz score (out of 7)")
ax.set_title("Pre-quiz vs final quiz score by gamification tactic")
fig.savefig(graphs_dir / "5_pre_post.png", dpi=200, bbox_inches="tight")
plt.close(fig)