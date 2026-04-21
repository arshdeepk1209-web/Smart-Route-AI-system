import heapq

# Graph structure (nodes with weights)
graph = {
    "1": {"2": 3, "6": 4, "7": 5},
    "2": {"1": 3, "8": 2},
    "3": {"6": 2, "9": 3, "10": 4},
    "4": {"10": 5},
    "5": {"6": 3, "7": 2},
    "6": {"1": 4, "3": 2, "5": 3},
    "7": {"1": 5, "5": 2},
    "8": {"2": 2},
    "9": {"3": 3},
    "10": {"3": 4, "4": 5}
}

# ✅ DIJKSTRA (Shortest Path)
def dijkstra(start, end):
    queue = [(0, [start])]
    visited = set()

    while queue:
        dist, path = heapq.heappop(queue)
        node = path[-1]

        if node == end:
            return path, dist

        if node not in visited:
            visited.add(node)
            for neighbor, weight in graph.get(node, {}).items():
                heapq.heappush(queue, (dist + weight, path + [neighbor]))

    return [], float("inf")


# ✅ DFS (Traversal)
def dfs(start, end):
    stack = [(start, [start])]
    visited = set()

    while stack:
        node, path = stack.pop()

        if node == end:
            return path, len(path) - 1

        if node not in visited:
            visited.add(node)
            for neighbor in graph.get(node, {}):
                stack.append((neighbor, path + [neighbor]))

    return [], 0
