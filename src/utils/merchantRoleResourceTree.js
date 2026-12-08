function deepCloneTree(node) {
  if (!node) return null;
  const clone = { ...node };
  if (node.children && node.children.length) {
    clone.children = node.children.map(child => deepCloneTree(child));
  } else {
    clone.children = node.children || [];
  }
  return clone;
}

function isSpecificVehicleModule(node) {
  if (!node) return false;
  const name = node.resCanme || "";
  const ename = (node.resEname || "").toLowerCase();
  const code = (node.resCode || "").toLowerCase();
  return (
    name === "特定车管理" ||
    ename === "specificvehiclemanagement" ||
    code.indexOf("specificvehiclemanagement") !== -1
  );
}

function isInternalCarMenu(node) {
  if (!node) return false;
  const name = node.resCanme || "";
  const ename = (node.resEname || "").toLowerCase();
  return name === "内部临停车" || ename === "internalcar";
}

function findInternalCarBranch(nodes) {
  if (!nodes || !nodes.length) return null;
  for (let i = 0; i < nodes.length; i++) {
    const item = nodes[i];
    if (isSpecificVehicleModule(item)) {
      const children = item.children || [];
      const internal = children.find(child => isInternalCarMenu(child));
      if (internal) {
        return deepCloneTree({
          ...item,
          children: [deepCloneTree(internal)]
        });
      }
    }
    const nested = findInternalCarBranch(item.children);
    if (nested) return nested;
  }
  return null;
}

function collectResourceIds(nodes, set) {
  if (!nodes) return;
  nodes.forEach(item => {
    if (item.resourceId != null) {
      set.add(item.resourceId);
    }
    if (item.children && item.children.length) {
      collectResourceIds(item.children, set);
    }
  });
}

function treeContainsInternalCarMenu(nodes) {
  if (!nodes || !nodes.length) return false;
  for (let i = 0; i < nodes.length; i++) {
    const item = nodes[i];
    if (isInternalCarMenu(item)) return true;
    if (treeContainsInternalCarMenu(item.children)) return true;
  }
  return false;
}

/**
 * 商户角色功能权限：补充「特定车管理 - 内部临停车」二级菜单及按钮权限树
 * （数据来自普通角色权限树，resourceId 与后端保持一致）
 */
export function mergeMerchantInternalCarTree(merchantTree, fullRoleTree) {
  const list = merchantTree ? merchantTree.slice() : [];
  if (treeContainsInternalCarMenu(list)) {
    return list;
  }
  const branch = findInternalCarBranch(fullRoleTree || []);
  if (!branch) {
    return list;
  }
  const existingIds = new Set();
  collectResourceIds(list, existingIds);
  if (existingIds.has(branch.resourceId)) {
    return list;
  }
  list.push(branch);
  return list;
}