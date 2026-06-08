Project Name:
Deadline Dash: Sprint to Delivery

Course:
COM0463 IT Project Management

Student:
Eren Çalışkan

Student ID:
1900005324

Project Type:
Browser-based HTML5/JavaScript Scheduling Rhythm Game

How to Run:
Open index.html directly in a modern web browser.

No installation is required.
No backend, database, npm, framework, or external library is used.

Technologies:
- HTML5
- CSS3
- JavaScript
- HTML5 Canvas
- Web Audio API
- localStorage
- Web Crypto API SHA-256

Main Features:
- 12 campaign tracks
- 5 swim lanes: Design, Development, Testing, Deployment, Stakeholder
- Moving project task blocks
- Dependency arrows between tasks
- Critical path tasks shown in gold
- Non-critical float tasks shown with green buffer
- Randomised float values for non-critical tasks
- Dependency violation detection
- Delay penalty system
- Score and XP system
- PERFECT / EARLY / LATE timing based on hit zone
- Sound feedback for correct hits, timing, violations, and completion
- Track Preview screen before gameplay
- Detailed post-mortem report after each track
- Hit Sequence and Optimal Sequence comparison
- Critical Path Accuracy calculation
- Float Exploited Count
- Badges and achievements
- Daily Sprint seeded 3-track mode
- Daily Sprint seed generated using SHA-256(date string)
- Local leaderboard sorted by lowest delay and highest score
- CSV result export

Badges:
- Schedule Master: Complete a track with 0 dependency violations.
- Critical Path Pro: Achieve 100% critical path accuracy.
- Float Exploiter: Exploit at least 2 float tasks in a track.
- Gantt Guru: Complete all 12 campaign tracks.
- Sprint Champion: Finish Daily Sprint with total delay <= 5 days.

Proposal Compliance:
This project follows the COM0463 Deadline Dash proposal requirements:

- 12 project tracks
- CPM critical path system
- Dependency violation detection
- Float visualisation
- Daily Sprint seeded 3-track run
- Post-track post-mortem
- PERFECT / EARLY / LATE timing
- Sound feedback
- Local leaderboard
- Randomised float values
- CSV result export
- Offline static browser application

NFR / Testing Notes:
- Daily Sprint seed is generated using SHA-256(date string).
- The same date always produces the same Daily Sprint seed and same selected tracks.
- NFR Random Test runs 5 random-hit simulations.
- NFR Random Test checks whether PERFECT rate is <=30%.
- The application runs offline by opening index.html.
- No backend, database, npm, frameworks, or external libraries are used.

How to Test:
1. Open index.html in a browser.
2. Select Track 1 and click Start Track.
3. Review the Track Preview screen.
4. Click Begin Run.
5. Click tasks only after their dependencies are completed.
6. Click a later task too early to test Dependency Violation.
7. Complete all tasks to see the post-mortem report.
8. Click Export Result to download the CSV file.
9. Select Track 12 to test the large network.
10. Click Daily Sprint to test the SHA-256 seeded 3-track mode.
11. Click Run NFR Random Test to check the PERFECT rate requirement.

Submission Files:
- index.html
- style.css
- script.js
- README.txt