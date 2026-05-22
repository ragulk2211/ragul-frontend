export const roleRedirect = (role) => {
  switch (role) {
    case "superadmin":
      return "/admin/analytics";
    case "admin":
      return "/admin/dashboard";
    case "kitchen":
      return "/admin/orders";
    case "staff":
      return "/admin/orders";
    default:
      return "/";
  }
};