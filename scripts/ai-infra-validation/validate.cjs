const assert = require("node:assert/strict");
const { readFileSync, readdirSync, existsSync } = require("node:fs");
const { basename, dirname, extname, join, relative, resolve, sep } = require("node:path");
const YAML = require("yaml");
const TOML = require("smol-toml");

const root = resolve(__dirname, "../..");

function filesUnder(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name === "node_modules" || entry.name === ".git" || entry.name === ".scratch") return [];
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return filesUnder(path);
    return entry.isFile() ? [path] : [];
  });
}

function frontmatter(content) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(content);
  assert.ok(match, "Missing YAML frontmatter");
  const metadata = YAML.parse(match[1]);
  assert.ok(metadata && typeof metadata === "object" && !Array.isArray(metadata), "Expected a metadata object");
  return metadata;
}

function validateSkill(path, content) {
  const metadata = frontmatter(content);
  const name = basename(dirname(path));
  assert.match(name, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  assert.ok(name.length <= 64, "Skill name exceeds 64 characters");
  assert.equal(metadata.name, name);
  assert.equal(typeof metadata.description, "string");
  assert.ok(metadata.description.trim() && metadata.description.length <= 1024, "Invalid description length");
  assert.doesNotMatch(metadata.description, /[<>]/);
  return metadata;
}

function checkLinks(path, content) {
  const prose = content.replace(/^([ \t]*)(?:~{3,}|\x60{3,})[^\n]*\n[\s\S]*?^\1(?:~{3,}|\x60{3,})[ \t]*$/gm, "");
  for (const match of prose.matchAll(/\]\(([^)\s]+)\)/g)) {
    const target = match[1];
    if (/^(?:[a-z][a-z0-9+.-]*:|#|\/\/)/i.test(target)) continue;
    const resolved = resolve(dirname(path), decodeURIComponent(target.split("#", 1)[0]));
    const fromRoot = relative(root, resolved);
    assert.ok(fromRoot !== ".." && !fromRoot.startsWith(".." + sep), "Link leaves the template: " + target);
    assert.ok(existsSync(resolved), "Broken relative link: " + target);
  }
}

const checks = {
  ".toml": (path, content) => {
    const data = TOML.parse(content);
    if (path.startsWith(join(root, ".codex", "agents") + sep)) {
      const role = basename(path, ".toml");
      assert.equal(data.name, role.replaceAll("-", "_"));
      assert.ok(data.description && data.developer_instructions, "Missing agent description or instructions");
      assert.ok(existsSync(join(root, ".claude", "agents", role + ".md")), "Missing Claude agent mirror");
    }
  },
  ".json": (_path, content) => JSON.parse(content),
  ".yaml": (_path, content) => YAML.parse(content),
  ".yml": (_path, content) => YAML.parse(content),
  ".md": (path, content) => {
    checkLinks(path, content);
    if (basename(path) === "SKILL.md" && path.startsWith(join(root, ".agents") + sep)) {
      const skill = validateSkill(path, content);
      const allowed = new Set(["name", "description", "license", "allowed-tools", "metadata", "compatibility"]);
      assert.ok(Object.keys(skill).every((key) => allowed.has(key)), "Unknown canonical frontmatter field");
      const name = basename(dirname(path));
      const metadata = YAML.parse(readFileSync(join(dirname(path), "agents", "openai.yaml"), "utf8"));
      assert.ok(metadata.interface?.display_name && metadata.interface?.short_description, "Missing Codex metadata");
      const wrapper = join(root, ".claude", "skills", name, "SKILL.md");
      const wrapped = readFileSync(wrapper, "utf8");
      assert.ok(wrapped.includes("../../../.agents/skills/" + name + "/SKILL.md"), "Wrapper does not link to the canonical skill");
      if (metadata.policy?.allow_implicit_invocation === false) {
        assert.equal(frontmatter(wrapped)["disable-model-invocation"], true);
      }
    } else if (basename(path) === "SKILL.md" && path.startsWith(join(root, ".claude") + sep)) {
      validateSkill(path, content);
    } else if (path.startsWith(join(root, ".claude", "agents") + sep)) {
      const metadata = frontmatter(content);
      const role = basename(path, ".md");
      assert.equal(metadata.name, role);
      assert.ok(metadata.description && metadata.tools, "Missing agent description or tool list");
      assert.ok(existsSync(join(root, ".codex", "agents", role + ".toml")), "Missing Codex agent mirror");
    }
  }
};

const surfaces = [".agents", ".claude", ".codex", "docs/agents", "docs/backlog.md", "extras", "mcp", "sandbox", "vault"];
const roots = ["README.md", "AGENTS.md", "CLAUDE.md", ".mcp.json"];
const paths = [
  ...roots.map((path) => join(root, path)),
  ...surfaces.flatMap((path) => extname(path) === ".md" ? [join(root, path)] : filesUnder(join(root, path)))
];

let checked = 0;
let errors = 0;
for (const path of paths) {
  const check = checks[extname(path)];
  if (!check) continue;
  try {
    check(path, readFileSync(path, "utf8"));
    checked++;
  } catch (error) {
    console.error(relative(root, path) + ": " + error.message);
    errors++;
  }
}
if (errors) process.exitCode = 1;
else console.log("Validated " + checked + " Markdown, JSON, YAML and TOML files.");
