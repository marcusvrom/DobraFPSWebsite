using System;using System.IO;using System.Linq;using System.Collections.Generic;using UnityEngine;
public partial class PaperGame{public static void LaminasSite(string pasta){Directory.CreateDirectory(pasta);
 ReadLooks(File.ReadAllText("dados/trajes/Catalogo.txt"));
 void B(string n,FoldMesh f){using var w=new BinaryWriter(File.Create(pasta+"/"+n+".bin"));w.Write(f.ids.Count);foreach(int i in f.ids){var v=f.pos[i];var c=f.tones[i];w.Write(v.x);w.Write(v.y);w.Write(v.z);w.Write(c.r);w.Write(c.g);w.Write(c.b);w.Write(f.ink[i].x);w.Write(f.ink[i].y);}}
 void G(string n,Action<FoldMesh> b){var f=new FoldMesh();b(f);B(n,f);}
 G("Lua_Fio",f=>Forge(f,true));G("Lua_Cabo",MoonGrip);G("Leque_Fio",f=>Forge(f,false));G("Leque_Cabo",f=>FanGrip(f,-1));G("Leque_Livre",f=>FanGrip(f,1));
 Resources.Hook=(n,t)=>t==typeof(Shader)?new Shader():null;var g=new PaperGame();var dump=new List<(string,FoldMesh)>();FoldMesh.Espia=(f,n)=>dump.Add((n,f));
 using var ix=new StreamWriter(pasta+"/trajes.txt");
 foreach(var l in looks)for(int s=0;s<4;s++){dump.Clear();var cab=new GameObject("cab").transform;var peito=new GameObject("peito").transform;g.LookArt(cab,peito,s,l,true);
  int k=0;foreach(var (n,f) in dump){bool c=cab.kids.Any(q=>(q.GetComponent<MeshFilter>()?.sharedMesh?.name??"").Contains(n));var a=l.tones[s/2*3+1];B($"{l.code}-{s}-{k}",f);ix.WriteLine($"{l.code}|{s}|{k}|{(c?"cab":"peito")}|{n}|{a.r}|{a.g}|{a.b}|{l.rarity}");k++;}}
 FoldMesh.Espia=null;}}
