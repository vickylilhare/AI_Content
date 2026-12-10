*Quick Recap --RAG Learning*
 
RAG Pipeline with Ingestion UI
Tech stack and Architecture
Frontend -reactjs
Backend -Nodejs
Vector DB -Mongo DB
Embedding -Mistral
LLM --Groq

-------Classroom Session
Code base Explanation for Ingestion staring with package.json and .env file
Other emebedding and reranking models
Ingestion with API calls
-------------Classroom session-------------
Assignment overview
Exploring embedding models and executing in postman API


*Step -1*
Pre-requisties:
1) MongoDB
MongoDB uri-mongodb+srv://GenAIMay:izgQzN00pUKzfclm@cluster0.2d2re6p.mongodb.net/?appName=Cluster0
Database -kb_testcasegenerator
testcase collection -test_cases
testcase vector index -vector_index
usestories collection -user_stories
userstory vector index -vector_index_userstories
BM-25 (Atlas Search)
testcases BM25 index --testcases_bm25
*Mongo DB ---Free versions limits with 3 index*
*Delete the existing testcases in the Mongo DB*
*App Installation*
1)Extract the zip file
2)Copy the path -C:\Users\Sudarshan R\Desktop\Training\RAG-Training\Day-3\rag-mongo-demo-v9 2\rag-mongo-demo-v9
3)Open the vscode 
--File -New Folder-Paste the path -files will be loaded
4) Configuring MongoDB,Mistral LLM details,Groq 
 -- in .env file
5) Install node dependencies
Open terminal and run the below command
npm install
6) Make the application up
Open terminal and run the below command
npm run dev

*Ingestion*
1)Launch the app 
2)Convert to json 
--upload the testcases from excel (data folder of the project)
output:
Converted Json file with testcases
-------API Calls Netowrk --
http://localhost:3001/api/upload-excel --Excel to json

3)Embedding and store
upload the json file and start creating embedding


*Tech Stack*
Front End --Reactjs +Typescript
Back End --node.js

