Context:
Act as a Senior Developer create strictly HTML page for testcase generator with customized UI
not embedding/Without Langflow chat CDN

Instructions:
1) Strictly DO NOT use the below langflow CDN for chat 
<script src="https://cdn.jsdelivr.net/gh/langflow-ai/langflow-embedded-chat@main/dist/build/static/js/bundle.min.js"></script>
2) Mandatorily Chat UI should be Custom One calling the Langflow API 
3) Chat UI should have the Option for cleary and Copy
4) Generated Testcases should be exported in the Excel with below Format
TC ID|Description|Steps|Priority|Expected Result
5) UI should be a Description about the Testcase Generator
6) Toggle for Dark and Light Theme
7) UI should have sample user stories for Banking,insurance and Finance
8) Chat bot name should be "Siri"
9) Welcome message should be "Happy to help you in Testcase generation"
10) Error message should be in red
11) Chat should be Always opened
12) Placeholder for the chat window should be --"Am Siri Here Type your user stories"
13) use the below API --API Baseurl,flowid,API key and model should be configurable in the
script file no hardcoing in the HTML

HTTP Method -Post
Endpoint -http://localhost:7860/api/v1/run/9a9545d3-d107-4797-b742-455662d9d2ea
BaseUrl-http://localhost:7860/api/v1/run
Flow ID-9a9545d3-d107-4797-b742-455662d9d2ea
API Key-sk-of3l0Ih8R1o_LYQdBgTpLBSEDOmUS6oYYrrWdiu-m8M


Request Body:
{
		           "output_type": "chat",
		           "input_type": "chat",
		           "input_value": "Generate Fund transfer testcases",
		           "tweaks": {
		             "GroqModel-wSKwj": {
		               "model_name": "llama-3.3-70b-versatile"
		             }
		           }
		         }













