import pandas as pd
from scipy import stats
from pathlib import Path

graphs_dir = Path(__file__).resolve().parent
data_path = graphs_dir.parent / "data" / "participants.csv"

df = pd.read_csv(data_path)

# only keep people who finished the study
df = df[df["finished"].astype(str).str.upper() == "TRUE"]

conditions = ["control", "leaderboard", "quests", "timed"]

# One-way ANOVA: do the four conditions have different means? (p < 0.05 = significant)
# Test 1: score gain (graph 1)
groups = [df[df["condition"] == cond]["gain"] for cond in conditions]
f, p = stats.f_oneway(*groups)
print(f"Score gain:               F = {f:.2f}, p = {p:.3f}")

# Test 2: practice quiz accuracy (graph 2)
groups = [df[df["condition"] == cond]["lessonAccuracy"] for cond in conditions]
f, p = stats.f_oneway(*groups)
print(f"Practice accuracy:        F = {f:.2f}, p = {p:.3f}")

# Test 3: time on lessons (graph 3)
groups = [df[df["condition"] == cond]["lessonSeconds"] for cond in conditions]
f, p = stats.f_oneway(*groups)
print(f"Lesson time:              F = {f:.2f}, p = {p:.3f}")

# Test 4: survey ratings (graph 4)
print("\nSurvey:")

groups = [df[df["condition"] == cond]["s-1"] for cond in conditions]
f, p = stats.f_oneway(*groups)
print(f"  Felt competitive:         F = {f:.2f}, p = {p:.3f}")

groups = [df[df["condition"] == cond]["s-2"] for cond in conditions]
f, p = stats.f_oneway(*groups)
print(f"  Felt time pressure:       F = {f:.2f}, p = {p:.3f}")

groups = [df[df["condition"] == cond]["s-4"] for cond in conditions]
f, p = stats.f_oneway(*groups)
print(f"  Enjoyed it:               F = {f:.2f}, p = {p:.3f}")

groups = [df[df["condition"] == cond]["s-6"] for cond in conditions]
f, p = stats.f_oneway(*groups)
print(f"  Features helped me learn: F = {f:.2f}, p = {p:.3f}")

# Kruskal-Wallis: same question, but uses ranks so it doesn't assume normal data
# a good check since each group only has 8-9 people
print("\n=== Kruskal-Wallis ===")

#  Test 1: score gain (graph 1)
groups = [df[df["condition"] == cond]["gain"] for cond in conditions]
h, p = stats.kruskal(*groups)
print(f"Score gain:               H = {h:.2f}, p = {p:.3f}")

# Test 2: practice quiz accuracy (graph 2)
groups = [df[df["condition"] == cond]["lessonAccuracy"] for cond in conditions]
h, p = stats.kruskal(*groups)
print(f"Practice accuracy:        H = {h:.2f}, p = {p:.3f}")

# Test 3: time on lessons (graph 3)
groups = [df[df["condition"] == cond]["lessonSeconds"] for cond in conditions]
h, p = stats.kruskal(*groups)
print(f"Lesson time:              H = {h:.2f}, p = {p:.3f}")

# Test 4: survey ratings (graph 4)
print("\nSurvey:")

groups = [df[df["condition"] == cond]["s-1"] for cond in conditions]
h, p = stats.kruskal(*groups)
print(f"  Felt competitive:         H = {h:.2f}, p = {p:.3f}")

groups = [df[df["condition"] == cond]["s-2"] for cond in conditions]
h, p = stats.kruskal(*groups)
print(f"  Felt time pressure:       H = {h:.2f}, p = {p:.3f}")

groups = [df[df["condition"] == cond]["s-4"] for cond in conditions]
h, p = stats.kruskal(*groups)
print(f"  Enjoyed it:               H = {h:.2f}, p = {p:.3f}")

groups = [df[df["condition"] == cond]["s-6"] for cond in conditions]
h, p = stats.kruskal(*groups)
print(f"  Features helped me learn: H = {h:.2f}, p = {p:.3f}")

# Paired t-test: did scores go up from the pre-quiz to the final quiz? (graph 5)
# paired because each person took both quizzes
print("\n=== Paired t-test (pre vs final quiz) ===")

# Test 1: everyone
t, p = stats.ttest_rel(df["postScore"], df["preScore"])
print(f"All:                      t = {t:.2f}, p = {p:.3f}")

# Test 2: control
group = df[df["condition"] == "control"]
t, p = stats.ttest_rel(group["postScore"], group["preScore"])
print(f"  Control:                t = {t:.2f}, p = {p:.3f}")

# Test 3: leaderboard
group = df[df["condition"] == "leaderboard"]
t, p = stats.ttest_rel(group["postScore"], group["preScore"])
print(f"  Leaderboard:            t = {t:.2f}, p = {p:.3f}")

# Test 4: quests
group = df[df["condition"] == "quests"]
t, p = stats.ttest_rel(group["postScore"], group["preScore"])
print(f"  Quests:                 t = {t:.2f}, p = {p:.3f}")

# Test 5: timed
group = df[df["condition"] == "timed"]
t, p = stats.ttest_rel(group["postScore"], group["preScore"])
print(f"  Timed:                  t = {t:.2f}, p = {p:.3f}")