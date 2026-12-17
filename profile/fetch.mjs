import fs from "node:fs";
const token = process.env.GITHUB_TOKEN;
if (!token) {
  console.log("No GITHUB_TOKEN. Keeping existing data or labeled samples.");
  process.exit(0);
}
const { username } = JSON.parse(fs.readFileSync("profile/config.json"));
const query = `query($login:String!,$after:String){
 user(login:$login){
 followers{totalCount}
 contributionsCollection{
 totalCommitContributions totalPullRequestContributions totalIssueContributions
 contributionCalendar{weeks{contributionDays{date contributionCount}}}
 }
 repositories(first:50,after:$after,ownerAffiliations:[OWNER],privacy:PUBLIC,isFork:false){
 pageInfo{hasNextPage endCursor}
 nodes{stargazerCount languages(first:100,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}
 }
 }
}`;
let after = null,
  user;
const repos = [],
  languages = {};
do {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query, variables: { login: username, after } }),
  });
  if (!res.ok) throw Error("GitHub " + res.status);
  const { data, errors } = await res.json();
  if (errors) throw Error(JSON.stringify(errors));
  user = data.user;
  const { nodes, pageInfo } = user.repositories;
  repos.push(...nodes);
  after = pageInfo.hasNextPage ? pageInfo.endCursor : null;
} while (after);
for (const r of repos)
  for (const { size, node } of r.languages.edges)
    languages[node.name] = (languages[node.name] || 0) + size;
const c = user.contributionsCollection;
const result = {
  followers: user.followers.totalCount,
  stats: [
    c.totalCommitContributions,
    c.totalPullRequestContributions,
    c.totalIssueContributions,
    repos.reduce((s, r) => s + r.stargazerCount, 0),
    repos.length,
  ],
  languages,
  days: c.contributionCalendar.weeks.flatMap((w) =>
    w.contributionDays.map((d) => [d.date, d.contributionCount]),
  ),
};
fs.mkdirSync("profile/data", { recursive: true });
fs.writeFileSync("profile/data/github.json", JSON.stringify(result));
