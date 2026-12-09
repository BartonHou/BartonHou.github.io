"""Pull the original site's section markup and CSS out of index.html.

Text and static charts are kept word for word. Inline scripts are dropped, so
click-to-explore widgets are rebuilt as React components one by one.
"""
import re
s = open("index.html", encoding="utf8").read()
body = re.sub(r"<script[\s\S]*?</script>", "", s)
for sid in ["timeline", "education", "research", "projects", "work", "skills"]:
    m = re.search(r'<section[^>]*id="%s"[^>]*>([\s\S]*?)</section>' % sid, body)
    open("data/legacy/%s.html" % sid, "w", encoding="utf8").write(m.group(1))

css = re.search(r"<style>([\s\S]*?)</style>", s).group(1)
css = re.sub(r":root\s*\{[\s\S]*?\}", "", css, count=1)
for sel in [r"\*", "html", "body"]:
    css = re.sub(r"(^|\n)\s*%s\s*\{[^}]*\}" % sel, r"\1", css, count=1)
# map old variables onto the new theme
css = (css.replace("var(--ink-text)", "var(--night-text)").replace("var(--ink-muted)", "var(--night-muted)")
          .replace("var(--ink)", "var(--night)").replace("var(--text)", "var(--ink)")
          .replace("var(--display)", "var(--font-display)").replace("var(--body)", "var(--font-body)"))
open("app/legacy.css", "w", encoding="utf8").write(".legacy {\n" + css + "\n}\n")
print("ok")
