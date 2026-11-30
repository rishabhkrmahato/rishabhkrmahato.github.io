# Auto-generates a clean, future-proof repository tree from `git ls-files`.
# - Skips .gitignore, .gitkeep, .gitattributes noise (while preserving empty folders that have .gitkeep)
# - Summarizes folders with > max_files direct files into "(N files)"
# - Caps nesting at max_depth and summarizes deeper subtrees into "(N files)"
# - Auto-collapses <details> once the rendered tree exceeds collapse_lines

BEGIN {
  if (repo_name == "") repo_name = "rishabhkrmahato.github.io"
  if (max_files == "") max_files = 10
  if (max_depth == "") max_depth = 4
  if (collapse_lines == "") collapse_lines = 45
  total_tracked = 0
}

{
  gsub(/\r$/, "")
  if ($0 == "") next
  path = $0

  n = split(path, parts, "/")
  fname = parts[n]

  # Register all ancestor directories
  cur = ""
  for (i = 1; i < n; i++) {
    parent = cur
    cur = (cur == "" ? parts[i] : cur "/" parts[i])
    if (!(cur in dir_seen)) {
      dir_seen[cur] = 1
      dir_count[parent]++
      dir_child[parent, dir_count[parent]] = parts[i]
    }
  }

  # Hide Git plumbing files from display (their parent folder remains registered)
  if (fname == ".gitignore" || fname == ".gitkeep" || fname == ".gitattributes") {
    next
  }

  parent = cur
  file_count[parent]++
  file_child[parent, file_count[parent]] = fname
  total_tracked++

  anc = parent
  while (anc != "") {
    deep_files[anc]++
    if (index(anc, "/") > 0) {
      sub(/\/[^\/]+$/, "", anc)
    } else {
      anc = ""
    }
  }
}

function sort_arr(arr, count,    i, j, tmp) {
  for (i = 1; i <= count; i++) {
    for (j = i + 1; j <= count; j++) {
      if (tolower(arr[j]) < tolower(arr[i]) || (tolower(arr[j]) == tolower(arr[i]) && arr[j] < arr[i])) {
        tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp
      }
    }
  }
}

function emit(line) {
  out_n++
  out_lines[out_n] = line
}

function walk(dir, prefix, depth,    fc, dc, i, f_arr, d_arr, items_n, item_name, item_type, conn, next_pref, child_path, label, sub_n) {
  fc = file_count[dir] + 0
  dc = dir_count[dir] + 0

  for (i = 1; i <= fc; i++) f_arr[i] = file_child[dir, i]
  for (i = 1; i <= dc; i++) d_arr[i] = dir_child[dir, i]
  sort_arr(f_arr, fc)
  sort_arr(d_arr, dc)

  items_n = 0
  if (depth == 0) {
    if (fc > max_files) {
      items_n++; item_name[items_n] = "(" fc " files)"; item_type[items_n] = "summary"
    } else {
      for (i = 1; i <= fc; i++) { items_n++; item_name[items_n] = f_arr[i]; item_type[items_n] = "file" }
    }
    for (i = 1; i <= dc; i++) { items_n++; item_name[items_n] = d_arr[i]; item_type[items_n] = "dir" }
  } else {
    for (i = 1; i <= dc; i++) { items_n++; item_name[items_n] = d_arr[i]; item_type[items_n] = "dir" }
    if (fc > max_files) {
      items_n++; item_name[items_n] = "(" fc " files)"; item_type[items_n] = "summary"
    } else {
      for (i = 1; i <= fc; i++) { items_n++; item_name[items_n] = f_arr[i]; item_type[items_n] = "file" }
    }
  }

  for (i = 1; i <= items_n; i++) {
    conn = (i == items_n ? "└── " : "├── ")
    next_pref = prefix (i == items_n ? "    " : "│   ")

    if (item_type[i] == "dir") {
      child_path = (dir == "" ? item_name[i] : dir "/" item_name[i])
      sub_n = deep_files[child_path] + 0

      if (sub_n == 0 && (dir_count[child_path] + 0) == 0) {
        emit(prefix conn item_name[i] "/  (placeholder)")
      } else if (depth + 1 >= max_depth) {
        label = (sub_n == 1 ? "1 file" : sub_n " files")
        emit(prefix conn item_name[i] "/  (" label ")")
      } else if ((dir_count[child_path] + 0) == 0 && (file_count[child_path] + 0) > max_files) {
        emit(prefix conn item_name[i] "/  (" file_count[child_path] " files)")
      } else {
        emit(prefix conn item_name[i] "/")
        walk(child_path, next_pref, depth + 1)
      }
    } else {
      emit(prefix conn item_name[i])
    }
  }
}

END {
  out_n = 0
  emit(repo_name "/")
  walk("", "", 0)

  open_attr = (out_n <= collapse_lines ? " open" : "")
  print "<details" open_attr ">"
  print "<summary><strong>Repository Tree</strong> · " total_tracked " tracked files (auto-updated on commit)</summary>"
  print ""
  print "```text"
  for (i = 1; i <= out_n; i++) {
    print out_lines[i]
  }
  print "```"
  print "</details>"
}
