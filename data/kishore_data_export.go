package main

import (
	"encoding/csv"
	"encoding/json"
	"flag"
	"fmt"
	"log"
	"os"
	"strings"
)

type ContentData struct {
	LeafNodeName	string
	ContentTypes 	[]string
	Content 			[]string
}

type Node struct {
	Data     			string  	`json:"name"`
	StartRow		 	int 			`json:"-"`
	EndRow		 		int 			`json:"-"`
	Children 			[]*Node 	`json:"children,omitempty"`
	ContentTypes 	[]string 	`json:"contentTypes,omitempty"`
	Content 			[]string 	`json:"content"`
	IsLeafNode 		bool 			`json:"isLeafNode"`
}

type Config struct {
	InputB    *os.File
	InputC	  *os.File
	Output    *os.File
	PrintTree *bool
}

func initialize() (*Config, error) {
	inputB := flag.String("inputB", "data/physical_b.csv", "the node file to ingest")
	inputC := flag.String("inputC", "data/physical_c.csv", "the content file to ingest")
	output := flag.String("output", "data/physical_output.json", "the file stream to send output to")
	printTree := flag.Bool("print", false, "print the parsed tree to stdout")
	flag.Parse()
	outputFile := os.Stdout
	inputBFile, err := os.Open(*inputB)
	if err != nil {
		return nil, err
	}

	inputCFile, err := os.Open(*inputC)
	if err != nil {
		return nil, err
	}

	log.Print("Output: ", *output)
	if *output != "" {
		outputFile, err = os.Create(*output)
		if err != nil {
			return nil, err
		}
	}
	return &Config{
		InputB:     inputBFile,
		InputC:		inputCFile,
		Output:    outputFile,
		PrintTree: printTree,
	}, nil
}

func processContentCSV(input *os.File) ([]*ContentData, error) {
	reader := csv.NewReader(input)

	// Dump everything into memory.
	// This could be bad for large files.
	data, err := reader.ReadAll()
	if err != nil {
		return nil, err
	}

	contentList, err := processCsvContentData(data)

	if err != nil {
		return nil, err
	}
	return contentList, nil
}

func processCsvContentData(data [][]string) ([]*ContentData, error){
	if len(data) == 0 { 
		return nil, fmt.Errorf("No rows present in the data to perform conversion on") 
	}

	if len(data[0]) == 0 { 
		return nil, fmt.Errorf("No cols present in the data to perform conversion on") 
	}

	contentList := make([]*ContentData, 0)
	var currentLeaf *ContentData = nil

	for rowIndex := 0; rowIndex < len(data); rowIndex++ {

		row := data[rowIndex]

		leafNodeName := row[0]
		contentType := row[1]
		content := row[2]
		content = `<p>` + strings.Join(strings.Split(content,"\n"),`</p><p>`) + `</p>`

		if(len(strings.Trim(leafNodeName, " ")) > 0){
			currentLeaf = &ContentData{
				LeafNodeName:	leafNodeName,
				ContentTypes: make([]string, 0),
				Content: make([]string, 0),
			}

			contentList = append(contentList, currentLeaf)
		}

		currentLeaf.ContentTypes = append(currentLeaf.ContentTypes, contentType)
		currentLeaf.Content = append(currentLeaf.Content, content)
	}

	return contentList, nil
}

func processNodeCSV(input *os.File, contentList []*ContentData, printTree *bool) (*Node, error) {
	reader := csv.NewReader(input)

	// Dump everything into memory.
	// This could be bad for large files.
	nodeCsvRows, err := reader.ReadAll()
	if err != nil {
		return nil, err
	}

	if(len(contentList) != len(nodeCsvRows)){
		return nil, fmt.Errorf("data lengths don't match.")
	}

	// rowIndex := 0
	// colIndex := 0

	// rootNode := &Node{
	// 	Data:	nodeCsvRows[rowIndex][colIndex],
	// 	Children: make([]*Node, 0),
	// 	IsLeafNode: false,
	// }

	rootNode, error := createNodeTree(nodeCsvRows, contentList)

	//node, _, err := processNodeCsvData(rootNode, data, contentList, 0, 1)
	if error != nil {
		return nil, error
	}

	rootNode.ContentTypes = contentList[0].ContentTypes

	return rootNode, nil
}

var leafNodeIndex = 0

// func populateTree(nodeCsvColumns [][]string, contentList []*ContentData) (*Node, error){

// }

func createNodeTree(nodeCsvRows [][]string, contentList []*ContentData) (*Node, error){
	//EXPL: initialize inverted two dimensional array
	nodeCsvColumns := make([][]string, len(nodeCsvRows[0]))
	for initialColumnIndex := 0; initialColumnIndex < len(nodeCsvColumns); initialColumnIndex++ {
		nodeCsvColumns[initialColumnIndex] = make([]string, len(nodeCsvRows))
	}

	//EXPL: invert two dimensional array
	for csvRowIndex := 0; csvRowIndex < len(nodeCsvRows); csvRowIndex++ {
		for csvColumnIndex := 0; csvColumnIndex < len(nodeCsvRows[csvRowIndex]); csvColumnIndex++ {
			nodeCsvColumns[csvColumnIndex][csvRowIndex] = nodeCsvRows[csvRowIndex][csvColumnIndex]
		}
	}

	var rootNode *Node
	var currentNode *Node
	currentColumnNodes := make([]*Node, 0)
	var previousColumnNodes []*Node
	var currentParentNode *Node
	currentParentIndex := 0
	
	nodeCount := 0
	leafNodeCount := 0

	//EXPL: populate tree
	for csvColumnIndex := 0; csvColumnIndex < len(nodeCsvColumns); csvColumnIndex++ {
		csvColumn := nodeCsvColumns[csvColumnIndex]

		currentNode = nil
		currentParentIndex = 0
		if(previousColumnNodes != nil){
			if(currentParentNode != nil && currentParentNode.IsLeafNode){
				currentParentNode.Content = contentList[currentParentNode.StartRow].Content
			}

			currentParentNode = previousColumnNodes[currentParentIndex]

			// log.Print("Set parent node")
		}

		for  csvRowIndex := 0; csvRowIndex < len(nodeCsvRows); csvRowIndex++ {
			cellData := csvColumn[csvRowIndex]

			if(currentParentNode != nil && csvRowIndex > currentParentNode.EndRow){
				// log.Print("Row, Col, Data: ", fmt.Sprintf("%d, %d, %s", csvRowIndex, csvColumnIndex, cellData))

				// log.Print("parent end row: ", fmt.Sprintf("%d", currentParentNode.EndRow))

				// log.Print("parentIndex, parentCount: ", fmt.Sprintf("%d, %d", currentParentIndex, len(previousColumnNodes)))

				currentParentIndex++
				currentParentNode = previousColumnNodes[currentParentIndex]
			}

			if(cellData != ""){
				//EXPL: New Node Found!
				if(currentNode != nil){
					//EXPL: wrap up the last node's data
					currentNode.EndRow = csvRowIndex - 1

					// log.Print("current end row 1: ", fmt.Sprintf("%d", currentNode.EndRow))
				}

				currentNode = &Node{
					Data:	nodeCsvColumns[csvColumnIndex][csvRowIndex],
					StartRow: csvRowIndex,
					ContentTypes: contentList[0].ContentTypes,
				}

				if(rootNode == nil){
					rootNode = currentNode
				}else if(currentParentNode != nil){
					if(currentParentNode.Children == nil){
						currentParentNode.Children = make([]*Node, 0)
						currentParentNode.IsLeafNode = false
					}

					nodeCount++

					currentParentNode.Children = append(currentParentNode.Children, currentNode)
				}

				//EXPL: Peak to the right to see if this is a leaf node
				if(csvColumnIndex + 1 >= len(nodeCsvColumns) || nodeCsvColumns[csvColumnIndex + 1][csvRowIndex] == ""){
					currentNode.IsLeafNode = true
					currentNode.Content = contentList[currentNode.StartRow].Content

					leafNodeCount++

					leafNodeIndex++

					log.Print("LeafNodeIndex: ", leafNodeIndex)
				}

				currentColumnNodes = append(currentColumnNodes, currentNode)
			}

			if(currentNode != nil){
				currentNode.EndRow = len(csvColumn) - 1

				// log.Print("current end row 2: ", fmt.Sprintf("%d", currentNode.EndRow))
			}
		}

		// log.Print("moving current column to previous")
		previousColumnNodes = currentColumnNodes
		currentColumnNodes = make([]*Node, 0)
	}

	log.Print("LeafNodeCount, NodeCount: ", fmt.Sprintf("%d, %d", leafNodeCount, nodeCount))

	return rootNode, nil
	
}


func checkOutput(root *Node) (error){
	if(root.IsLeafNode && root.Content == nil){
		return fmt.Errorf("Error in result: %s", root.Data)
	}else{
		for _, child := range root.Children{
			err := checkOutput(child)

			if(err != nil){
				return err
			}
		}
	}

	return nil
}

func writeResult(node *Node, output *os.File) error {
	bytes, err := json.Marshal(node)
	if err != nil {
		return err
	}

	output.Write(bytes)
	return nil
}

func main() {
	config, err := initialize()
	if err != nil {
		log.Fatal(err)
	}

	content, err := processContentCSV(config.InputC)

	//log.Print(content)

	result, err := processNodeCSV(config.InputB, content, config.PrintTree)
	if err != nil {
		log.Fatal(err)
	}

	outputError := checkOutput(result)
	if outputError != nil {
		log.Fatal(outputError)
	}

	if err := writeResult(result, config.Output); err != nil {
		log.Fatal(err)
	}
}