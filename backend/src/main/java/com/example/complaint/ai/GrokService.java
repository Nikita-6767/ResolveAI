package com.example.complaint.ai;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import java.util.*;

@Service
public class GrokService {
 @Value("${xai.api.key:}") private String apiKey;
 @Value("${xai.api.url}") private String url;
 @Value("${xai.model}") private String model;
 private final RestClient http=RestClient.create();
 private final ObjectMapper json=new ObjectMapper();
 public record Analysis(String category,String priority,String department,String summary){}
 public Analysis analyze(String title,String description){
  if(apiKey==null||apiKey.isBlank()) return fallback(description);
  try{
   String prompt="Classify this complaint. Return ONLY JSON keys category, priority, department, summary. "+
    "category must be WATER, ELECTRICITY, ROAD, SANITATION, HEALTH, PUBLIC_SAFETY, EDUCATION or OTHER. "+
    "priority must be LOW, MEDIUM, HIGH or CRITICAL. Department is a short name. Summary is one sentence. "+
    "Priority is advisory for admin review. Title: "+title+" Description: "+description;
   Map<String,Object> body=Map.of("model",model,"input",List.of(
    Map.of("role","system","content","You classify complaints. Return valid JSON only."),
    Map.of("role","user","content",prompt)));
   String raw=http.post().uri(url).header("Authorization","Bearer "+apiKey).contentType(MediaType.APPLICATION_JSON)
    .body(body).retrieve().body(String.class);
   JsonNode root=json.readTree(raw);
   String content=root.path("output_text").asText();
   if(content.isBlank()) {
    for(JsonNode item:root.path("output")) {
     if("message".equals(item.path("type").asText())) {
      for(JsonNode part:item.path("content")) {
       if("output_text".equals(part.path("type").asText())) content=part.path("text").asText();
      }
     }
    }
   }
   content=content.replaceAll("(?s)^```json\\s*","").replaceAll("(?s)```\\s*$","").trim();
   JsonNode n=json.readTree(content);
   return new Analysis(allowed(n.path("category").asText(),"WATER","ELECTRICITY","ROAD","SANITATION","HEALTH","PUBLIC_SAFETY","EDUCATION","OTHER"),
    allowedPriority(n.path("priority").asText()),
    clip(n.path("department").asText("General Department"),120),clip(n.path("summary").asText("Submitted for review."),1000));
  }catch(Exception e){return fallback(description);}
 }
 private String allowed(String v,String... options){String x=v==null?"":v.trim().toUpperCase();return Arrays.asList(options).contains(x)?x:"OTHER";}
 private String allowedPriority(String v){String x=v==null?"":v.trim().toUpperCase();return Arrays.asList("LOW","MEDIUM","HIGH","CRITICAL").contains(x)?x:"MEDIUM";}
 private String clip(String s,int n){if(s==null||s.isBlank())return "Not provided";return s.substring(0,Math.min(n,s.length()));}
 private Analysis fallback(String d){
  String s=d.toLowerCase(),cat="OTHER",dep="General Department",p="MEDIUM";
  if(s.contains("water")||s.contains("leak")){cat="WATER";dep="Water Department";}
  else if(s.contains("light")||s.contains("electric")||s.contains("power")){cat="ELECTRICITY";dep="Electrical Department";}
  else if(s.contains("road")||s.contains("pothole")){cat="ROAD";dep="Road Department";}
  else if(s.contains("garbage")||s.contains("waste")||s.contains("drain")){cat="SANITATION";dep="Sanitation Department";}
  if(s.contains("urgent")||s.contains("danger")||s.contains("emergency"))p="HIGH";
  return new Analysis(cat,p,dep,"AI unavailable; complaint saved for manual review.");
 }
}
