const path = require('path');
const webpack = require('webpack');
const crypto = require('crypto');

// Webpack 4 defaults to MD4 hashes, which OpenSSL 3 (Node 17+) rejects.
const origCreateHash = crypto.createHash;
crypto.createHash = (algorithm, options) =>
	origCreateHash(algorithm === 'md4' ? 'sha256' : algorithm, options);

const CopyWebpackPlugin = require('copy-webpack-plugin');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const GitRevisionPlugin = require('git-revision-webpack-plugin')
const gitRevisionPlugin = new GitRevisionPlugin()

module.exports = {
	entry: ['babel-polyfill', './src/index.js'],

	output: {
		filename: '[name].[chunkhash].js',
		path: path.resolve(__dirname, 'dist'),
		hashFunction: 'sha256'
	},

	plugins: [
		new webpack.ProgressPlugin(), 
		new HtmlWebpackPlugin({
			template: './src/index.html'
		}),
		new CopyWebpackPlugin([
			{
				from: './assets',
				to: '.'
			}
		]),
		gitRevisionPlugin,
		new webpack.DefinePlugin({
			'VERSION': JSON.stringify(gitRevisionPlugin.version()),
			'COMMITHASH': JSON.stringify(gitRevisionPlugin.commithash()),
			'BRANCH': JSON.stringify(gitRevisionPlugin.branch()),
		})
	],

	module: {
		rules: [
			{
				test: /.(js|jsx)$/,
				include: [path.resolve(__dirname, 'src')],
				loader: 'babel-loader',

				options: {
					plugins: ['syntax-dynamic-import'],

					presets: [
						[
							'@babel/preset-env',
							{
								modules: false
							}
						]
					]
				}
			},
			{
				test: /\.html$/,
				use: [
					{
						loader: "html-loader"
					}
				]
			},
			{
                test:/\.css$/,
                use:['style-loader','css-loader']
            }
		]
	},

	
};
