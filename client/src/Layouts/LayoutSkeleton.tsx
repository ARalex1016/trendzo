const LayoutSkeleton = () => {
  return (
    <div className="flex flex-row w-screen min-h-svh">
      {/* Sidebar */}
      {/* <SidebarComponent /> */}

      {/* Right content area */}
      <div className="flex flex-col flex-1 min-h-screen min-w-0 relative">
        {/* <Header /> */}

        {/* Main */}
        <main className="w-full flex-1 bg-background ">{/* <Outlet /> */}</main>

        {/* Footer */}
        {/* {showFooter && (
          <footer className="shrink-0 h-12 bg-background border-t flex items-center justify-center text-sm">
            Footer
          </footer>
        )} */}
      </div>
    </div>
  );
};

export default LayoutSkeleton;
