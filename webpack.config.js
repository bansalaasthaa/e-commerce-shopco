const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const MiniCssExtractPlugin = require("mini-css-extract-plugin");
const CopyWebpackPlugin = require("copy-webpack-plugin");
const Handlebars = require("handlebars");

// Register Handlebars helpers
Handlebars.registerHelper("multiply", (a, b) => a * b);
Handlebars.registerHelper("eq", (a, b) => a === b);
Handlebars.registerHelper("gt", (a, b) => a > b);
Handlebars.registerHelper("lt", (a, b) => a < b);
Handlebars.registerHelper("subtract", (a, b) => a - b);
Handlebars.registerHelper("round", (a) => Math.round(a));
Handlebars.registerHelper("times", (n, block) => {
  let accum = "";
  for (let i = 0; i < n; i++) accum += block.fn(i);
  return accum;
});
Handlebars.registerHelper("discountedPrice", (price, pct) =>
  Math.round(price - (price * pct) / 100),
);
Handlebars.registerHelper("add", (a, b) => a + b);
Handlebars.registerHelper("renderStars", (rating) => {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  const empty = 5 - full - (half ? 1 : 0);
  return new Handlebars.SafeString(
    "★".repeat(full) + (half ? "½" : "") + "☆".repeat(empty),
  );
});
Handlebars.registerHelper("formatDate", (dateStr) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
});

module.exports = {
  entry: {
    main: "./src/js/main.js",
    shop: "./src/js/pages/shop.js",
    product: "./src/js/pages/product.js",
    cart: "./src/js/pages/cart.js",
  },

  output: {
    path: path.resolve(__dirname, "dist"),
    filename: "js/[name].js",
    clean: true,
    assetModuleFilename: "assets/[name][ext]",
  },

  module: {
    rules: [
      // Handlebars
      {
        test: /\.hbs$/,
        loader: "handlebars-loader",
        options: {
          helperDirs: [path.resolve(__dirname, "src/js/helpers")],
          partialDirs: [path.resolve(__dirname, "src/templates/partials")],
          precompileOptions: {
            knownHelpersOnly: false,
          },
        },
      },
      // SCSS
      {
        test: /\.scss$/,
        use: [
          MiniCssExtractPlugin.loader,
          {
            loader: "css-loader",
            options: { sourceMap: true },
          },
          {
            loader: "sass-loader",
            options: {
              sourceMap: true,
              sassOptions: {
                loadPaths: [path.resolve(__dirname, "node_modules")],
              },
            },
          },
        ],
      },
      // CSS
      {
        test: /\.css$/,
        use: [MiniCssExtractPlugin.loader, "css-loader"],
      },
      // Babel JS
      {
        test: /\.js$/,
        exclude: /node_modules/,
        use: {
          loader: "babel-loader",
          options: {
            presets: ["@babel/preset-env"],
          },
        },
      },
      // Assets
      {
        test: /\.(png|jpg|jpeg|gif|svg|webp)$/i,
        type: "asset/resource",
      },
      {
        test: /\.(woff|woff2|eot|ttf|otf)$/i,
        type: "asset/resource",
      },
    ],
  },

  plugins: [
    new MiniCssExtractPlugin({
      filename: "css/[name].css",
    }),

    // Home Page
    new HtmlWebpackPlugin({
      template: "./src/templates/index.hbs",
      filename: "index.html",
      chunks: ["main"],
      title: "Shop.co – Find Clothes That Match Your Style",
    }),

    // Shop Page
    new HtmlWebpackPlugin({
      template: "./src/templates/shop.hbs",
      filename: "shop.html",
      chunks: ["shop"],
      title: "Shop – Shop.co",
    }),

    // Product Page
    new HtmlWebpackPlugin({
      template: "./src/templates/product.hbs",
      filename: "product.html",
      chunks: ["product"],
      title: "Product – Shop.co",
    }),

    // Cart Page
    new HtmlWebpackPlugin({
      template: "./src/templates/cart.hbs",
      filename: "cart.html",
      chunks: ["cart"],
      title: "Your Cart – Shop.co",
    }),

    // Copy static assets
    new CopyWebpackPlugin({
      patterns: [{ from: "src/assets", to: "assets" }],
    }),
  ],

  devServer: {
    static: {
      directory: path.join(__dirname, "dist"),
    },
    compress: true,
    hot: true,
    liveReload: true,
    open: true,
    watchFiles: {
      paths: ["src/**/*.hbs", "src/**/*.scss", "src/**/*.js", "src/**/*.css"],
      options: {
        usePolling: true,
        interval: 500,
      },
    },
  },

  resolve: {
    extensions: [".js", ".scss"],
    alias: {
      "@scss": path.resolve(__dirname, "src/scss"),
      "@js": path.resolve(__dirname, "src/js"),
      "@templates": path.resolve(__dirname, "src/templates"),
    },
  },

  devtool: "source-map",
};
